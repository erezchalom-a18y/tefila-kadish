/**
 * worker.js — o programinha do Cloudflare que soma os Kadishim de todo mundo.
 *
 * E a UNICA coisa do projeto que roda fora do GitHub Pages. Existe porque o
 * GitHub Pages so entrega arquivo: nao tem onde guardar contagem.
 *
 * O QUE ELE GUARDA, e so isso:
 *   pais · nussach · tipo · lingua · dia · quantos
 *   e, numa tabela separada, pais · cidade · quantos — SEM DIA
 *
 * O que ele NAO guarda, de proposito: endereco de IP, identificador de
 * aparelho, nome, horario exato, nada que volte a uma pessoa. Duas pessoas do
 * mesmo pais, no mesmo dia, no mesmo nussach, sao o numero 2 — e nao ha como
 * separa-las depois. Num app de Kadish isso e o que importa: a pessoa esta de
 * luto, nao e hora de ser medida.
 *
 * O pais vem do proprio Cloudflare (request.cf.country), que ja sabe de onde
 * veio o pedido. Nao precisamos perguntar nada a ninguem nem instalar rastreador.
 *
 * A CIDADE (15/09) tambem vem do Cloudflare, e mora numa tabela propria SEM O
 * DIA. Nao e arrumacao, e privacidade: "cidade X, dia 15/09, 1 Kadish" e quase
 * um nome numa cidade pequena — quem sabe que alguem daquela comunidade esta de
 * luto fecha a conta sozinho. Sem o dia, a linha diz apenas "ja rezaram daqui".
 * Pelo mesmo motivo nao ha nussach nem lingua ali: cruzar tres coisas numa
 * cidade pequena volta a apontar para uma pessoa.
 *
 * Quando o Cloudflare nao souber a cidade, a linha simplesmente nao entra — e
 * isso e visivel (a lista fica vazia), nunca um erro calado.
 *
 * O NUMERO DO APARELHO (02/12, v76) — decisao dele, e ela muda a regra acima.
 * Ele pediu para saber "quantas pessoas acessaram, quantos acessos de cada
 * pessoa", e escolheu, entre as duas saidas que levei, a do numero por
 * aparelho. Entao existe agora uma terceira tabela, `aparelhos`, e ela guarda
 * SO isto:
 *   aparelho (um numero sorteado no proprio aparelho, 12 letras hexa)
 *   pais · primeiro dia · ultimo dia · quantas aberturas · quantos Kadishim
 * Continua sem IP, sem hora, sem cidade, sem nome. A cidade fica fora DESTA
 * tabela pelo mesmo motivo de sempre: aparelho + cidade + dia e uma pessoa.
 * As duas tabelas de antes continuam sem aparelho nenhum — a soma de todos nao
 * mudou. O numero so e sorteado em quem tocou "OK, prosseguir" no aviso de
 * privacidade; quem tocou "Apenas o essencial" continua sem numero.
 *
 * E A LISTA POR APARELHO SO SAI COM A CHAVE. Os totais (GET /) sempre foram
 * publicos, e podem continuar: sao somas. A lista nao: GET /aparelhos exige
 * ?k= igual ao segredo CHAVE_CONTADOR do Worker. Sem o segredo configurado,
 * a porta fica FECHADA para todo mundo — nunca aberta por esquecimento.
 *
 * O USO DO APP (08/12, v79) — decisao dele: "tempo dentro do app, se leu o
 * Kadish, de onde... o maximo de informacoes relevantes". A tabela `aparelhos`
 * ganhou, por aparelho: segundos no app (soma), tipo de aparelho (iphone, ipad,
 * android, computador, outro), se o app foi instalado na tela inicial, quantas
 * vezes comecou um Kadish, entrou no Treino, gravou a propria voz, e quantas
 * pessoas cadastrou em "Por quem rezo" (so o numero). E uma tabela nova,
 * `diario`, soma por dia e por evento — sem aparelho, sem pais, sem hora.
 * Tudo so com o numero sorteado, ou seja, so de quem tocou "OK, prosseguir"
 * no aviso NOVO (o texto do aviso mudou junto, nas 8 linguas).
 *
 * OS CAMINHOS:
 *   POST /  {nussach, tipo, lingua, aparelho?} -> soma 1 Kadish. Devolve 204.
 *   POST /  {evento: 'abriu', aparelho, plataforma?, instalado?, cadastrados?}
 *                                              -> soma 1 abertura do aparelho.
 *   POST /  {evento: 'tempo', aparelho, segundos} -> soma o tempo no app.
 *   POST /  {evento: 'uso', aparelho, uso: 'comecou'|'treino'|'gravou'}
 *   POST /  {evento: 'tela', aparelho, tela, segundos, nova} -> tempo numa tela (v80)
 *   POST /  {evento: 'visita'} -> soma 1 visita no dia e no pais, de TODO mundo,
 *                                 sem aparelho nenhum (v82)
 *   GET  /                                     -> os totais (somas), publicos.
 *   GET  /aparelhos?k=CHAVE                    -> a lista por aparelho, so com a chave.
 *
 * Ver COMO-LIGAR.md ao lado deste arquivo para o passo a passo.
 */

// So estes valores existem. Qualquer outra coisa e descartada sem somar.
const NUSSACHIM = ['ashkenaz', 'chabad', 'sefard', 'sefaradi'];
const TIPOS = ['yatom', 'derabanan'];
const LINGUAS = ['pt', 'en', 'es', 'fr', 'it', 'de', 'ru', 'he'];

// De onde o app e servido. Pedido que venha de outro lugar nao soma.
// Se um dia o endereco do app mudar, acrescente o novo aqui.
const ORIGENS = [
  'https://kadish.app',
  'https://www.kadish.app',
  'https://erezchalom-a18y.github.io',
];

function cabecalhos(origem) {
  const permitida = ORIGENS.includes(origem) ? origem : ORIGENS[0];
  return {
    'Access-Control-Allow-Origin': permitida,
    'Access-Control-Allow-Methods': 'GET, POST, OPTIONS',
    'Access-Control-Allow-Headers': 'Content-Type',
    'Access-Control-Max-Age': '86400',
  };
}

/** Data no formato AAAA-MM-DD, em UTC. Sem hora: hora identificaria demais. */
const hoje = () => new Date().toISOString().slice(0, 10);

/** O numero do aparelho: 12 letras hexa, sorteadas no aparelho. Qualquer
 *  outra coisa e descartada — inclusive um numero "bonito" que alguem invente
 *  para parecer outra pessoa nao passa por aqui com outro formato. */
const APARELHO = /^[0-9a-f]{12}$/;

/** Uma abertura ou um Kadish de um aparelho. `campo` e 'aberturas' ou
 *  'kadishim' — escolhido aqui dentro, nunca vindo do pedido. */
async function somarAparelho(env, aparelho, pais, campo) {
  if (typeof aparelho !== 'string' || !APARELHO.test(aparelho)) return false;
  if (campo !== 'aberturas' && campo !== 'kadishim') return false;
  const d = hoje();
  await env.DB.prepare(
    `INSERT INTO aparelhos (aparelho, pais, primeiro_dia, ultimo_dia, aberturas, kadishim)
     VALUES (?, ?, ?, ?, ?, ?)
     ON CONFLICT (aparelho) DO UPDATE SET
       ${campo} = ${campo} + 1, ultimo_dia = excluded.ultimo_dia, pais = excluded.pais`
  ).bind(aparelho, pais || 'XX', d, d,
         campo === 'aberturas' ? 1 : 0, campo === 'kadishim' ? 1 : 0).run();
  return true;
}

// ---- o uso do app (v79) ----
const PLATAFORMAS = ['iphone', 'ipad', 'android', 'computador', 'outro'];
const USOS = { comecou: 'comecados', treino: 'treinos', gravou: 'gravacoes' };
const inteiro = (v, min, max) => (Number.isInteger(v) && v >= min && v <= max) ? v : null;

/** Soma n num evento do dia. `evento` vem sempre daqui de dentro. */
async function somarDia(env, evento, n) {
  await env.DB.prepare(
    `INSERT INTO diario (dia, evento, n) VALUES (?, ?, ?)
     ON CONFLICT (dia, evento) DO UPDATE SET n = n + excluded.n`
  ).bind(hoje(), evento, n).run();
}

/** O que a abertura traz alem de "abriu": tipo de aparelho, se esta instalado
 *  e quantas pessoas cadastradas. Cada um so entra se vier no formato certo. */
async function detalhesDaAbertura(env, aparelho, dados) {
  const sets = [], vals = [];
  if (PLATAFORMAS.includes(dados.plataforma)) { sets.push('plataforma = ?'); vals.push(dados.plataforma); }
  if (typeof dados.instalado === 'boolean') { sets.push('instalado = ?'); vals.push(dados.instalado ? 1 : 0); }
  const cad = inteiro(dados.cadastrados, 0, 50);
  if (cad !== null) { sets.push('cadastrados = ?'); vals.push(cad); }
  if (!sets.length) return;
  await env.DB.prepare(`UPDATE aparelhos SET ${sets.join(', ')} WHERE aparelho = ?`).bind(...vals, aparelho).run();
}

async function somarTempo(env, aparelho, segundos) {
  // de 1 segundo a 4 horas por envio; fora disso e lixo ou aba esquecida aberta
  const s = inteiro(segundos, 1, 14400);
  if (s === null || typeof aparelho !== 'string' || !APARELHO.test(aparelho)) return false;
  const r = await env.DB.prepare('UPDATE aparelhos SET segundos = segundos + ? WHERE aparelho = ?').bind(s, aparelho).run();
  if (!r || !r.meta || r.meta.changes !== 1) return false;   // aparelho que nunca abriu: nao inventa linha
  await somarDia(env, 'segundos', s);
  return true;
}

async function somarUso(env, aparelho, uso) {
  const campo = USOS[uso];
  if (!campo || typeof aparelho !== 'string' || !APARELHO.test(aparelho)) return false;
  const r = await env.DB.prepare(`UPDATE aparelhos SET ${campo} = ${campo} + 1 WHERE aparelho = ?`).bind(aparelho).run();
  if (!r || !r.meta || r.meta.changes !== 1) return false;
  await somarDia(env, uso, 1);
  return true;
}

// ---- as telas do app (v80) ----
const TELAS = ['kadish', 'treino', 'comousar', 'porquem', 'oque', 'onderezar', 'ajustes', 'aprender'];
async function somarTela(env, aparelho, dados) {
  if (!TELAS.includes(dados.tela) || typeof aparelho !== 'string' || !APARELHO.test(aparelho)) return false;
  const s = inteiro(dados.segundos, 0, 14400);
  if (s === null) return false;
  const nova = dados.nova === true ? 1 : 0;
  if (!s && !nova) return false;
  // so aparelho que ja abriu o app: nao se inventa aparelho por uma tela
  const existe = await env.DB.prepare('SELECT 1 AS ok FROM aparelhos WHERE aparelho = ?').bind(aparelho).first();
  if (!existe) return false;
  await env.DB.prepare(
    `INSERT INTO telas (aparelho, tela, vezes, segundos) VALUES (?, ?, ?, ?)
     ON CONFLICT (aparelho, tela) DO UPDATE SET vezes = vezes + excluded.vezes, segundos = segundos + excluded.segundos`
  ).bind(aparelho, dados.tela, nova, s).run();
  // POR DIA tambem (31/12, pedido dele: "quero tudo isso no contador e por dia").
  // Vai para o `diario`, que e soma: dia, tela e quantos — SEM aparelho. A tabela
  // `telas`, que tem aparelho, continua sem dia: as duas coisas nunca se juntam.
  if (nova) await somarDia(env, 'tela:' + dados.tela, 1);
  if (s) await somarDia(env, 'telaseg:' + dados.tela, s);
  return true;
}

// ---- todas as visitas (v82): dia, pais e quantos. Nada mais. ----
async function somarVisita(env, pais) {
  await env.DB.prepare(
    `INSERT INTO visitas (dia, pais, n) VALUES (?, ?, 1)
     ON CONFLICT (dia, pais) DO UPDATE SET n = n + 1`
  ).bind(hoje(), pais || 'XX').run();
}

const diasAtras = (n) => new Date(Date.now() - n * 86400000).toISOString().slice(0, 10);

async function listaDeAparelhos(env) {
  const r = await env.DB.prepare(
    `SELECT aparelho, pais, primeiro_dia, ultimo_dia, aberturas, kadishim, segundos,
            plataforma, instalado, comecados, treinos, gravacoes, cadastrados
     FROM aparelhos ORDER BY ultimo_dia DESC, kadishim DESC, aparelho ASC`
  ).all();
  const linhas = r.results || [];
  const soma = (f) => linhas.reduce((s, l) => s + (l[f] || 0), 0);
  const conta = (f) => linhas.filter(f).length;
  const d7 = diasAtras(6), d30 = diasAtras(29), d90 = diasAtras(89);

  // o dia a dia dos ultimos 90 dias: eventos do `diario`, Kadishim da
  // `contagem` (todos, inclusive de quem nao tem numero) e aparelhos novos
  const dias = {};
  const dia = (d) => (dias[d] = dias[d] || { dia: d, visitas: 0, aberturas: 0, aberturasApp: 0, kadishim: 0, novos: 0, segundos: 0, comecados: 0, treinos: 0, gravacoes: 0,
    telas: {}, paises: {}, paisesKadish: {}, paisesNovos: {} });
  const mais = (obj, k, n) => { obj[k] = (obj[k] || 0) + n; };
  const ev = { abertura: 'aberturas', abertura_app: 'aberturasApp', segundos: 'segundos', comecou: 'comecados', treino: 'treinos', gravou: 'gravacoes' };
  for (const l of ((await env.DB.prepare('SELECT dia, evento, n FROM diario WHERE dia >= ?').bind(d90).all()).results || [])) {
    if (ev[l.evento]) { dia(l.dia)[ev[l.evento]] += l.n; continue; }
    // tela:<nome> = visitas; telaseg:<nome> = segundos -> telas[nome] = [visitas, segundos]
    const [tipo, tela] = String(l.evento).split(':');
    if ((tipo === 'tela' || tipo === 'telaseg') && TELAS.includes(tela)) {
      const t = dia(l.dia).telas; t[tela] = t[tela] || [0, 0];
      t[tela][tipo === 'tela' ? 0 : 1] += l.n;
    }
  }
  // de onde, por dia: so o PAIS. A cidade continua sem dia, de proposito.
  for (const l of ((await env.DB.prepare('SELECT dia, pais, SUM(n) AS n FROM contagem WHERE dia >= ? GROUP BY dia, pais').bind(d90).all()).results || [])) {
    dia(l.dia).kadishim += l.n; mais(dia(l.dia).paisesKadish, l.pais, l.n);
  }
  for (const l of linhas) if (l.primeiro_dia >= d90) { dia(l.primeiro_dia).novos++; mais(dia(l.primeiro_dia).paisesNovos, l.pais, 1); }
  for (const l of ((await env.DB.prepare('SELECT dia, pais, n FROM visitas WHERE dia >= ?').bind(d90).all()).results || [])) {
    dia(l.dia).visitas += l.n; mais(dia(l.dia).paises, l.pais, l.n);
  }
  const vis = await env.DB.prepare('SELECT SUM(n) AS n, MIN(dia) AS desde FROM visitas').first();
  const visPais = ((await env.DB.prepare('SELECT pais, SUM(n) AS n FROM visitas GROUP BY pais ORDER BY n DESC').all()).results || []).map(l => [l.pais, l.n]);

  const plat = {};
  for (const l of linhas) { const k = l.plataforma || 'desconhecido'; plat[k] = (plat[k] || 0) + 1; }

  const telas = ((await env.DB.prepare(
    `SELECT tela, COUNT(*) AS pessoas, SUM(vezes) AS vezes, SUM(segundos) AS segundos
     FROM telas GROUP BY tela ORDER BY pessoas DESC, vezes DESC`).all()).results || [])
    .map(l => [l.tela, l.pessoas, l.vezes, l.segundos]);
  const app = await env.DB.prepare("SELECT SUM(n) AS n FROM diario WHERE evento = 'abertura_app'").first();

  return {
    visitas: (vis && vis.n) || 0,
    visitasDesde: (vis && vis.desde) || null,
    visitasPorPais: visPais,
    pessoas: linhas.length,
    aberturas: soma('aberturas'),
    aberturasApp: (app && app.n) || 0,
    telas,
    kadishim: soma('kadishim'),
    segundos: soma('segundos'),
    ativos7: conta(l => l.ultimo_dia >= d7),
    ativos30: conta(l => l.ultimo_dia >= d30),
    voltaram: conta(l => l.ultimo_dia > l.primeiro_dia),
    comecaram: conta(l => l.comecados > 0),
    terminaram: conta(l => l.kadishim > 0),
    usaramTreino: conta(l => l.treinos > 0),
    gravaram: conta(l => l.gravacoes > 0),
    cadastraram: conta(l => l.cadastrados > 0),
    instalados: conta(l => l.instalado),
    uso: { comecados: soma('comecados'), treinos: soma('treinos'), gravacoes: soma('gravacoes'), cadastrados: soma('cadastrados') },
    plataformas: Object.entries(plat).sort((a, b) => b[1] - a[1]),
    dias: Object.values(dias).sort((a, b) => a.dia < b.dia ? -1 : 1),
    porAparelho: linhas.map(l =>
      [l.aparelho, l.pais, l.primeiro_dia, l.ultimo_dia, l.aberturas, l.kadishim,
       l.segundos, l.plataforma, l.instalado, l.comecados, l.treinos, l.gravacoes, l.cadastrados]),
  };
}

/** A chave confere? Sem o segredo configurado no Worker, NUNCA confere. */
// O campo "Value" do Cloudflare aceita varias linhas: um Enter ou um espaco no fim
// entra na senha sem ninguem ver, e ela nunca mais confere (31/12). Por isso as
// pontas em branco nao contam, dos dois lados.
const chaveCerta = (env) => (env && typeof env.CHAVE_CONTADOR === 'string') ? env.CHAVE_CONTADOR.trim() : '';
function chaveConfere(env, pedido) {
  const certa = chaveCerta(env);
  if (certa.length < 12) return false;
  return (new URL(pedido.url).searchParams.get('k') || '').trim() === certa;
}

async function somar(env, dados, pais, cidade) {
  const { nussach, tipo, lingua } = dados || {};
  if (!NUSSACHIM.includes(nussach)) return false;
  if (!TIPOS.includes(tipo)) return false;
  if (!LINGUAS.includes(lingua)) return false;

  // ON CONFLICT: soma atomica. Duas pessoas rezando ao mesmo tempo nao se
  // atropelam — foi por isso que escolhi D1 (SQLite) e nao KV.
  await env.DB.prepare(
    `INSERT INTO contagem (pais, nussach, tipo, lingua, dia, n)
     VALUES (?, ?, ?, ?, ?, 1)
     ON CONFLICT (pais, nussach, tipo, lingua, dia)
     DO UPDATE SET n = n + 1`
  ).bind(pais || 'XX', nussach, tipo, lingua, hoje()).run();

  // A cidade e opcional de proposito: sem ela o Kadish continua contando no
  // total e no pais. Uma linha a menos aqui nunca pode custar a contagem.
  if (cidade) {
    await env.DB.prepare(
      `INSERT INTO cidades (pais, cidade, n) VALUES (?, ?, 1)
       ON CONFLICT (pais, cidade) DO UPDATE SET n = n + 1`
    ).bind(pais || 'XX', cidade).run();
  }
  return true;
}

async function totais(env) {
  const soma = async (coluna) => {
    const r = await env.DB.prepare(
      `SELECT ${coluna} AS chave, SUM(n) AS n FROM contagem
       GROUP BY ${coluna} ORDER BY n DESC`
    ).all();
    return (r.results || []).map(l => [l.chave, l.n]);
  };
  const geral = await env.DB.prepare(
    'SELECT SUM(n) AS n, MIN(dia) AS desde FROM contagem'
  ).first();

  // As cidades saem da tabela propria. Vem so o nome e quantos — nunca o dia.
  const cid = await env.DB.prepare(
    'SELECT pais, cidade, n FROM cidades ORDER BY n DESC, cidade ASC'
  ).all();

  return {
    total: (geral && geral.n) || 0,
    desde: (geral && geral.desde) || null,
    porCidade: (cid.results || []).map(l => [l.cidade, l.pais, l.n]),
    porPais: await soma('pais'),
    porLingua: await soma('lingua'),
    porNussach: await soma('nussach'),
    porTipo: await soma('tipo'),
  };
}

export default {
  async fetch(pedido, env) {
    const origem = pedido.headers.get('Origin') || '';
    const cab = cabecalhos(origem);

    if (pedido.method === 'OPTIONS') return new Response(null, { status: 204, headers: cab });

    const caminho = new URL(pedido.url).pathname.replace(/\/+$/, '');

    if (pedido.method === 'GET' && caminho === '/aparelhos') {
      const json = { ...cab, 'Content-Type': 'application/json; charset=utf-8',
                     'Cache-Control': 'no-store' };
      if (!chaveConfere(env, pedido)) {
        // diz SO se a senha guardada no Cloudflare e curta demais para valer (e ai
        // nenhuma abre); nunca nada sobre a senha digitada
        const curta = chaveCerta(env).length < 12;
        return new Response(JSON.stringify({ erro: 'chave errada', configurar: curta }), { status: 403, headers: json });
      }
      try {
        return new Response(JSON.stringify(await listaDeAparelhos(env)), { headers: json });
      } catch (e) {
        return new Response(JSON.stringify({ erro: 'nao consegui ler os aparelhos' }),
          { status: 500, headers: json });
      }
    }

    if (pedido.method === 'GET') {
      try {
        const t = await totais(env);
        return new Response(JSON.stringify(t), {
          headers: { ...cab, 'Content-Type': 'application/json; charset=utf-8',
                     'Cache-Control': 'public, max-age=60' },
        });
      } catch (e) {
        return new Response(JSON.stringify({ erro: 'nao consegui ler os totais' }),
          { status: 500, headers: { ...cab, 'Content-Type': 'application/json' } });
      }
    }

    if (pedido.method === 'POST') {
      // pedido que nao vem do app nao soma
      if (!ORIGENS.includes(origem)) return new Response(null, { status: 204, headers: cab });
      let dados = null;
      try { dados = await pedido.json(); } catch (e) { dados = null; }
      const pais = (pedido.cf && pedido.cf.country) || 'XX';
      // A cidade pode nao vir; quando nao vier, nao se inventa nada.
      const cidade = (pedido.cf && pedido.cf.city) || '';
      const aparelho = dados && typeof dados === 'object' ? dados.aparelho : undefined;
      try {
        if (dados && dados.evento === 'abriu') {
          if (await somarAparelho(env, aparelho, pais, 'aberturas')) {
            await detalhesDaAbertura(env, aparelho, dados);
            await somarDia(env, 'abertura', 1);
            if (dados.instalado === true) await somarDia(env, 'abertura_app', 1);   // entrou pelo app instalado
          }
        } else if (dados && dados.evento === 'tempo') {
          await somarTempo(env, aparelho, dados.segundos);
        } else if (dados && dados.evento === 'uso') {
          await somarUso(env, aparelho, dados.uso);
        } else if (dados && dados.evento === 'tela') {
          await somarTela(env, aparelho, dados);
        } else if (dados && dados.evento === 'visita') {
          await somarVisita(env, pais);
        } else if (dados && dados.evento) {
          // evento desconhecido: nao soma nada (nem como Kadish)
        } else if (await somar(env, dados, pais, cidade) && aparelho !== undefined) {
          // so conta o Kadish no aparelho se ele contou na soma de todos
          await somarAparelho(env, aparelho, pais, 'kadishim');
        }
      } catch (e) { /* nunca atrapalhar quem reza */ }
      // 204 sempre: nao contamos para quem envia se somou ou nao
      return new Response(null, { status: 204, headers: cab });
    }

    return new Response(null, { status: 405, headers: cab });
  },
};
