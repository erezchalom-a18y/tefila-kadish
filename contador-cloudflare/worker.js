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
 * OS CAMINHOS:
 *   POST /  {nussach, tipo, lingua, aparelho?} -> soma 1 Kadish. Devolve 204.
 *   POST /  {evento: 'abriu', aparelho}        -> soma 1 abertura do aparelho.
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

async function listaDeAparelhos(env) {
  const r = await env.DB.prepare(
    `SELECT aparelho, pais, primeiro_dia, ultimo_dia, aberturas, kadishim
     FROM aparelhos ORDER BY ultimo_dia DESC, kadishim DESC, aparelho ASC`
  ).all();
  const linhas = r.results || [];
  return {
    pessoas: linhas.length,
    aberturas: linhas.reduce((s, l) => s + l.aberturas, 0),
    kadishim: linhas.reduce((s, l) => s + l.kadishim, 0),
    porAparelho: linhas.map(l =>
      [l.aparelho, l.pais, l.primeiro_dia, l.ultimo_dia, l.aberturas, l.kadishim]),
  };
}

/** A chave confere? Sem o segredo configurado no Worker, NUNCA confere. */
function chaveConfere(env, pedido) {
  const certa = env && env.CHAVE_CONTADOR;
  if (!certa || typeof certa !== 'string' || certa.length < 12) return false;
  const k = new URL(pedido.url).searchParams.get('k') || '';
  return k === certa;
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
        return new Response(JSON.stringify({ erro: 'chave errada' }), { status: 403, headers: json });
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
          await somarAparelho(env, aparelho, pais, 'aberturas');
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
