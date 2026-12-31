/**
 * testar-contador.mjs — prova o programinha do Cloudflare sem gastar nada.
 *
 * O worker.js roda no Cloudflare, sobre um banco D1 (que e SQLite). Aqui ele
 * roda no seu computador, sobre o SQLite que vem dentro do proprio Node, com
 * um adaptador que imita a interface do D1. E o mesmo SQL, o mesmo codigo — so
 * o lugar muda.
 *
 * Confere:
 *   - soma de verdade, e soma ATOMICA (100 pedidos ao mesmo tempo = 100);
 *   - o pais vem do Cloudflare e e guardado;
 *   - lixo e recusado (nussach inventado, lingua inventada, corpo torto);
 *   - pedido de fora do app nao soma;
 *   - os totais saem certos, por pais, cidade, lingua, nussach e tipo;
 *   - a tabela das cidades nao tem dia (ver o porque no schema.sql);
 *   - as tabelas das SOMAS nao guardam IP, aparelho nem hora;
 *   - a tabela dos aparelhos (v76, decisao dele de 02/12) guarda SO o numero
 *     sorteado, o pais, o primeiro e o ultimo dia e as duas contagens;
 *   - a lista por aparelho NAO sai sem a chave, com a chave errada, nem
 *     quando a chave nao foi configurada no Worker.
 *
 * Uso: node testar-contador.mjs
 */
import { DatabaseSync } from 'node:sqlite';
import { readFileSync } from 'node:fs';

const worker = (await import('./contador-cloudflare/worker.js')).default;
const APP = 'https://erezchalom-a18y.github.io';

/** Adaptador minimo que faz o SQLite do Node parecer o D1 do Cloudflare. */
function bancoDeMentira() {
  const db = new DatabaseSync(':memory:');
  db.exec(readFileSync('contador-cloudflare/schema.sql', 'utf8'));
  return {
    db,
    prepare(sql) {
      let args = [];
      const st = () => db.prepare(sql);
      const api = {
        bind(...a) { args = a; return api; },
        // o D1 de verdade devolve { success, meta: { changes } } — o worker le o
        // meta.changes para saber se o aparelho existia (v79). Sem isto, o teste
        // mediria um banco que responde diferente do de verdade.
        async run() { const r = st().run(...args); return { success: true, ...r, meta: { changes: r.changes, last_row_id: Number(r.lastInsertRowid) } }; },
        async all() { return { results: st().all(...args) }; },
        async first() { return st().get(...args) ?? null; },
      };
      return api;
    },
  };
}

const pedido = (metodo, corpo, { origem = APP, pais = 'BR', cidade = '', caminho = '/' } = {}) => {
  const r = new Request('https://contador.exemplo' + caminho, {
    method: metodo,
    headers: origem ? { Origin: origem, 'Content-Type': 'application/json' } : {},
    body: corpo === undefined ? undefined : JSON.stringify(corpo),
  });
  // O `cf` e o que o Cloudflare poe em todo pedido. A cidade pode nao vir —
  // e esse caso e testado de proposito mais abaixo.
  Object.defineProperty(r, 'cf', { value: { country: pais, city: cidade } });
  return r;
};

let falhas = 0;
const confere = (nome, condicao, detalhe = '') => {
  if (condicao) { console.log('OK    ' + nome); }
  else { falhas++; console.log('FALHA ' + nome + (detalhe ? '\n        ' + detalhe : '')); }
};

const env = { DB: bancoDeMentira() };
const kadish = (n, t, l, pais, cidade) =>
  worker.fetch(pedido('POST', { nussach: n, tipo: t, lingua: l }, { pais, cidade }), env);
const ler = async () => (await (await worker.fetch(pedido('GET'), env)).json());

// --- soma simples
await kadish('chabad', 'yatom', 'pt', 'BR');
await kadish('chabad', 'yatom', 'pt', 'BR');
await kadish('ashkenaz', 'derabanan', 'he', 'IL');
let t = await ler();
confere('soma tres Kadishim', t.total === 3, 'deu ' + t.total);
confere('separa por pais', JSON.stringify(t.porPais) === '[["BR",2],["IL",1]]', JSON.stringify(t.porPais));
confere('separa por lingua', JSON.stringify(t.porLingua) === '[["pt",2],["he",1]]', JSON.stringify(t.porLingua));
confere('separa por nussach', JSON.stringify(t.porNussach) === '[["chabad",2],["ashkenaz",1]]', JSON.stringify(t.porNussach));
confere('separa por tipo', JSON.stringify(t.porTipo) === '[["yatom",2],["derabanan",1]]', JSON.stringify(t.porTipo));

// --- lixo nao soma
const antes = (await ler()).total;
await worker.fetch(pedido('POST', { nussach: 'inventado', tipo: 'yatom', lingua: 'pt' }), env);
await worker.fetch(pedido('POST', { nussach: 'chabad', tipo: 'qualquer', lingua: 'pt' }), env);
await worker.fetch(pedido('POST', { nussach: 'chabad', tipo: 'yatom', lingua: 'klingon' }), env);
await worker.fetch(pedido('POST', { nussach: 'chabad' }), env);
await worker.fetch(pedido('POST', 'isto nao e um objeto'), env);
await worker.fetch(pedido('POST', undefined), env);
confere('lixo nao soma', (await ler()).total === antes, 'passou de ' + antes + ' para ' + (await ler()).total);

// --- pedido de fora do app nao soma
await worker.fetch(pedido('POST', { nussach: 'chabad', tipo: 'yatom', lingua: 'pt' },
                          { origem: 'https://site-qualquer.example' }), env);
await worker.fetch(pedido('POST', { nussach: 'chabad', tipo: 'yatom', lingua: 'pt' }, { origem: '' }), env);
confere('pedido de fora do app nao soma', (await ler()).total === antes);

// --- soma atomica: 100 ao mesmo tempo
const env2 = { DB: bancoDeMentira() };
await Promise.all(Array.from({ length: 100 }, () =>
  worker.fetch(pedido('POST', { nussach: 'sefard', tipo: 'yatom', lingua: 'fr' }, { pais: 'FR' }), env2)));
const t2 = await (await worker.fetch(pedido('GET'), env2)).json();
confere('100 ao mesmo tempo dao 100', t2.total === 100, 'deu ' + t2.total);

// --- POR CIDADE (15/09), e a promessa de privacidade que vem junto
// Ele pediu os dois numeros: o do aparelho dele e o do mundo, "por cidade ou
// pais". A cidade entrou numa tabela SEM DIA, e estas linhas existem para que
// isso continue verdade no dia em que alguem mexer no schema.
{
  const env3 = { DB: bancoDeMentira() };
  const k3 = (pais, cidade) => worker.fetch(
    pedido('POST', { nussach: 'chabad', tipo: 'yatom', lingua: 'pt' }, { pais, cidade }), env3);
  await k3('BR', 'Sao Paulo');
  await k3('BR', 'Sao Paulo');
  await k3('IL', 'Jerusalem');
  await k3('BR', '');            // o Cloudflare nao soube a cidade
  const t3 = await (await worker.fetch(pedido('GET'), env3)).json();

  confere('conta por cidade',
    JSON.stringify(t3.porCidade) === '[["Sao Paulo","BR",2],["Jerusalem","IL",1]]',
    JSON.stringify(t3.porCidade));
  confere('sem cidade o Kadish continua contando no total e no pais',
    t3.total === 4 && JSON.stringify(t3.porPais) === '[["BR",3],["IL",1]]',
    `total=${t3.total} pais=${JSON.stringify(t3.porPais)}`);

  const colCid = env3.DB.db.prepare("SELECT name FROM pragma_table_info('cidades')")
    .all().map(c => c.name);
  // A LINHA QUE MAIS IMPORTA DESTE BLOCO. "cidade X, dia 15/09, 1 Kadish" e
  // quase um nome numa cidade pequena. Sem o dia, e so "ja rezaram daqui".
  confere('a tabela das cidades NAO tem dia, nem nussach, nem lingua',
    JSON.stringify(colCid) === '["pais","cidade","n"]', colCid.join(', '));
}


// --- O NUMERO DO APARELHO (02/12, v76)
// Ele: "quantas pessoas acessaram, quantos acessos de cada pessoa" — e escolheu
// o numero por aparelho. A regra de privacidade mudou POR DECISAO DELE, e estas
// linhas existem para que a regra NOVA continue verdade: a lista por aparelho
// so tem o que foi prometido, e so sai com a chave.
{
  const CHAVE = 'chave-de-teste-123456';
  const env4 = { DB: bancoDeMentira(), CHAVE_CONTADOR: CHAVE };
  const A = 'a1b2c3d4e5f6', B = '0123456789ab';
  const post = (corpo, op = {}) => worker.fetch(pedido('POST', corpo, op), env4);
  const kad = (aparelho, op) => post({ nussach: 'chabad', tipo: 'yatom', lingua: 'pt', aparelho }, op);
  const lista = async (k, e = env4) => worker.fetch(
    pedido('GET', undefined, { caminho: '/aparelhos' + (k === undefined ? '' : '?k=' + encodeURIComponent(k)) }), e);

  await post({ evento: 'abriu', aparelho: A });
  await post({ evento: 'abriu', aparelho: A });
  await post({ evento: 'abriu', aparelho: B }, { pais: 'IL', cidade: 'Jerusalem' });
  await kad(A); await kad(A); await kad(A);
  await kad(B, { pais: 'IL' });
  await kad(undefined);                                  // quem tocou "Apenas o essencial"
  await kad('NAO-E-UM-NUMERO');                          // formato estranho
  await post({ evento: 'abriu', aparelho: "x'); DROP TABLE aparelhos;--" });
  await post({ evento: 'abriu', aparelho: A }, { origem: 'https://site-qualquer.example' });
  await post({ nussach: 'inventado', tipo: 'yatom', lingua: 'pt', aparelho: B });   // lixo

  const r = await lista(CHAVE);
  const d = r.ok ? await r.json() : {};
  confere('com a chave certa a lista sai', r.status === 200, 'status ' + r.status);
  confere('conta as pessoas (aparelhos diferentes)', d.pessoas === 2, JSON.stringify(d));
  const linhaA = (d.porAparelho || []).find(l => l[0] === A) || [];
  const linhaB = (d.porAparelho || []).find(l => l[0] === B) || [];
  confere('conta os acessos de cada aparelho', linhaA[4] === 2 && linhaB[4] === 1,
    JSON.stringify(d.porAparelho));
  confere('conta os Kadishim de cada aparelho', linhaA[5] === 3 && linhaB[5] === 1,
    JSON.stringify(d.porAparelho));
  confere('o pais vem junto, sem cidade', linhaB[1] === 'IL' && linhaB.length === 13 && !linhaB.includes('Jerusalem'),
    JSON.stringify(linhaB));
  confere('os dias nao tem hora', [linhaA[2], linhaA[3]].every(x => /^\d{4}-\d{2}-\d{2}$/.test(x)),
    JSON.stringify(linhaA));

  const tot = await (await worker.fetch(pedido('GET'), env4)).json();
  confere('sem numero de aparelho o Kadish continua no total, e abrir nao conta como Kadish',
    tot.total === 6, 'total=' + tot.total + ' (4 com aparelho + 1 sem + 1 com numero estranho)');
  confere('numero estranho, de fora do app ou lixo nao vira aparelho',
    d.pessoas === 2 && d.aberturas === 3 && d.kadishim === 4, JSON.stringify(d));
  confere('os totais publicos nao mostram aparelho nenhum',
    !JSON.stringify(tot).includes(A) && !('porAparelho' in tot) && !('pessoas' in tot),
    JSON.stringify(tot).slice(0, 200));

  // A PORTA DA LISTA. As quatro maneiras de NAO poder ler.
  confere('sem chave a lista nao sai', (await lista(undefined)).status === 403);
  confere('com a chave errada a lista nao sai', (await lista('errada-errada-errada')).status === 403);
  confere('sem a chave configurada no Worker, nem a "certa" abre',
    (await lista(CHAVE, { DB: env4.DB })).status === 403);
  confere('Enter ou espaco no fim da senha do Cloudflare nao atrapalha',
    (await lista(CHAVE, { ...env4, CHAVE_CONTADOR: CHAVE + '\n' })).status === 200 && (await lista('errada-errada-errada', { ...env4, CHAVE_CONTADOR: CHAVE + '\n' })).status === 403);
  confere('a recusa diz se a senha do Cloudflare e curta, e nada mais',
    JSON.stringify([await (await lista('x', { DB: env4.DB, CHAVE_CONTADOR: 'curta' })).json(), await (await lista('x')).json()]) ===
    '[{"erro":"chave errada","configurar":true},{"erro":"chave errada","configurar":false}]');
  confere('senha so de espacos nao abre', (await lista('            ', { DB: env4.DB, CHAVE_CONTADOR: '            ' })).status === 403);
  confere('chave curta demais no Worker deixa a porta fechada',
    (await lista('curta', { DB: env4.DB, CHAVE_CONTADOR: 'curta' })).status === 403);

  const colAp = env4.DB.db.prepare("SELECT name FROM pragma_table_info('aparelhos')").all().map(c => c.name);
  confere('a tabela dos aparelhos guarda so o que foi prometido',
    // a lista mudou em 08/12 (v79) POR DECISAO DELE: tempo, tipo de aparelho,
    // instalado, uso do Treino/gravacao e QUANTAS pessoas cadastradas
    JSON.stringify(colAp) === '["aparelho","pais","primeiro_dia","ultimo_dia","aberturas","kadishim","segundos","plataforma","instalado","comecados","treinos","gravacoes","cadastrados"]',
    colAp.join(', '));
  confere('a tabela dos aparelhos NAO tem IP, hora, cidade nem nome',
    !colAp.some(c => /^(ip|agente|hora|horario|cidade|nome|usuario|user_agent)$/i.test(c)), colAp.join(', '));
  const colCid4 = env4.DB.db.prepare("SELECT name FROM pragma_table_info('cidades')").all().map(c => c.name);
  confere('a cidade continua sem aparelho', !colCid4.includes('aparelho'), colCid4.join(', '));
}

// --- O USO DO APP (08/12, v79)
// Ele: "tempo dentro do app, se leu kadish, de onde... o maximo de informacoes
// relevantes". Escolheu as quatro: tempo, como usam, tipo de aparelho, dia a dia.
{
  const CHAVE = 'chave-de-teste-123456';
  const env5 = { DB: bancoDeMentira(), CHAVE_CONTADOR: CHAVE };
  const A = 'aaaaaaaaaaaa', B = 'bbbbbbbbbbbb', FANTASMA = 'cccccccccccc';
  const post = (corpo, op = {}) => worker.fetch(pedido('POST', corpo, op), env5);
  await post({ evento: 'abriu', aparelho: A, plataforma: 'iphone', instalado: true, cadastrados: 2 });
  await post({ evento: 'abriu', aparelho: A, plataforma: 'iphone', instalado: true, cadastrados: 2 });
  await post({ evento: 'abriu', aparelho: B, plataforma: 'nave-espacial', instalado: 'sim', cadastrados: 999 });
  await post({ evento: 'tempo', aparelho: A, segundos: 300 });
  await post({ evento: 'tempo', aparelho: A, segundos: 60 });
  await post({ evento: 'tempo', aparelho: A, segundos: 0 });          // lixo
  await post({ evento: 'tempo', aparelho: A, segundos: 99999 });      // aba esquecida
  await post({ evento: 'tempo', aparelho: A, segundos: '300' });      // texto
  await post({ evento: 'tempo', aparelho: FANTASMA, segundos: 50 });  // nunca abriu
  await post({ evento: 'uso', aparelho: A, uso: 'comecou' });
  await post({ evento: 'uso', aparelho: A, uso: 'comecou' });
  await post({ evento: 'uso', aparelho: A, uso: 'treino' });
  await post({ evento: 'uso', aparelho: A, uso: 'gravou' });
  await post({ evento: 'uso', aparelho: B, uso: 'comecou' });
  await post({ evento: 'uso', aparelho: A, uso: 'DROP TABLE' });      // lixo
  await post({ evento: 'uso', aparelho: FANTASMA, uso: 'treino' });
  await post({ nussach: 'chabad', tipo: 'yatom', lingua: 'pt', aparelho: A });
  await post({ evento: 'inventado', nussach: 'chabad', tipo: 'yatom', lingua: 'pt', aparelho: A });
  await post({ evento: 'tempo', aparelho: B, segundos: 40 }, { origem: 'https://site-qualquer.example' });

  const r = await worker.fetch(pedido('GET', undefined, { caminho: '/aparelhos?k=' + CHAVE }), env5);
  const d = r.ok ? await r.json() : {};
  const lA = (d.porAparelho || []).find(l => l[0] === A) || [];
  const lB = (d.porAparelho || []).find(l => l[0] === B) || [];
  confere('o tempo no app soma so os envios validos (300 + 60)', lA[6] === 360 && d.segundos === 360, JSON.stringify(lA));
  confere('tipo de aparelho e instalado entram; valor estranho fica de fora', lA[7] === 'iphone' && lA[8] === 1 && lB[7] === '' && lB[8] === 0, JSON.stringify([lA, lB]));
  confere('"Por quem rezo" chega so como NUMERO, e numero absurdo fica de fora', lA[12] === 2 && lB[12] === 0, JSON.stringify([lA[12], lB[12]]));
  confere('comecou, Treino e gravacao contam por aparelho', lA[9] === 2 && lA[10] === 1 && lA[11] === 1 && lB[9] === 1, JSON.stringify(lA));
  confere('aparelho que nunca abriu nao vira linha por tempo ou uso', d.pessoas === 2, 'pessoas=' + d.pessoas);
  confere('evento desconhecido nao conta como Kadish', lA[5] === 1, 'kadishim=' + lA[5]);
  confere('de fora do app nao soma tempo', lB[6] === 0, JSON.stringify(lB));
  confere('os resumos: comecaram 2, terminaram 1, Treino 1, gravaram 1, cadastraram 1, instalados 1',
    d.comecaram === 2 && d.terminaram === 1 && d.usaramTreino === 1 && d.gravaram === 1 && d.cadastraram === 1 && d.instalados === 1,
    JSON.stringify({ c: d.comecaram, t: d.terminaram, tr: d.usaramTreino, g: d.gravaram, ca: d.cadastraram, i: d.instalados }));
  confere('ativos nos ultimos 7 e 30 dias', d.ativos7 === 2 && d.ativos30 === 2);
  const hoje = d.dias && d.dias[d.dias.length - 1];
  confere('o dia a dia de hoje: 3 aberturas, 1 Kadish, 2 novos, 360 s, 3 comecados, 1 treino, 1 gravacao',
    hoje && hoje.aberturas === 3 && hoje.kadishim === 1 && hoje.novos === 2 && hoje.segundos === 360 &&
    hoje.comecados === 3 && hoje.treinos === 1 && hoje.gravacoes === 1, JSON.stringify(hoje));
  const plat = Object.fromEntries(d.plataformas || []);
  confere('tipos de aparelho somados (quem nao disse fica como desconhecido)', plat.iphone === 1 && plat.desconhecido === 1, JSON.stringify(d.plataformas));
  const colDia = env5.DB.db.prepare("SELECT name FROM pragma_table_info('diario')").all().map(c => c.name);
  confere('o dia a dia NAO tem aparelho, pais, cidade nem hora', JSON.stringify(colDia) === '["dia","evento","n"]', colDia.join(', '));
  confere('sem a chave o relatorio de uso nao sai', (await worker.fetch(pedido('GET', undefined, { caminho: '/aparelhos' }), env5)).status === 403);
  // --- as telas (v80): "em que paginas, por quanto tempo"
  await post({ evento: 'tela', aparelho: A, tela: 'ajustes', segundos: 40, nova: true });
  await post({ evento: 'tela', aparelho: A, tela: 'ajustes', segundos: 20, nova: false });
  await post({ evento: 'tela', aparelho: A, tela: 'ajustes', segundos: 5, nova: true });
  await post({ evento: 'tela', aparelho: B, tela: 'ajustes', segundos: 0, nova: true });
  await post({ evento: 'tela', aparelho: A, tela: 'porquem', segundos: 90, nova: true });
  await post({ evento: 'tela', aparelho: A, tela: 'pagina-inventada', segundos: 30, nova: true });   // lixo
  await post({ evento: 'tela', aparelho: A, tela: 'kadish', segundos: 99999, nova: true });          // lixo
  await post({ evento: 'tela', aparelho: FANTASMA, tela: 'ajustes', segundos: 10, nova: true });     // nunca abriu
  await post({ evento: 'abriu', aparelho: A, plataforma: 'iphone', instalado: true });               // pelo app instalado
  const r2 = await worker.fetch(pedido('GET', undefined, { caminho: '/aparelhos?k=' + CHAVE }), env5);
  const d2 = await r2.json();
  const telas = Object.fromEntries((d2.telas || []).map(l => [l[0], l.slice(1)]));
  confere('telas: pessoas, visitas e tempo somados por tela', JSON.stringify(telas.ajustes) === '[2,3,65]' && JSON.stringify(telas.porquem) === '[1,1,90]',
    JSON.stringify(d2.telas));
  confere('tela inventada, tempo absurdo ou aparelho que nunca abriu ficam de fora', !telas['pagina-inventada'] && !telas.kadish && d2.pessoas === 2,
    JSON.stringify(d2.telas));
  confere('entradas pelo app instalado: contadas (3 aberturas de A com instalado)', d2.aberturasApp === 3, 'aberturasApp=' + d2.aberturasApp);
  const colTela = env5.DB.db.prepare("SELECT name FROM pragma_table_info('telas')").all().map(c => c.name);
  confere('a tabela das telas NAO tem dia, hora, cidade nem nome', JSON.stringify(colTela) === '["aparelho","tela","vezes","segundos"]', colTela.join(', '));

  // --- todas as visitas (v82): "quantos acessaram, mesmo que so para ver"
  await post({ evento: 'visita' });
  await post({ evento: 'visita' });
  await post({ evento: 'visita' }, { pais: 'IL' });
  await post({ evento: 'visita', aparelho: A });                                     // o numero e ignorado
  await post({ evento: 'visita' }, { origem: 'https://site-qualquer.example' });     // de fora: nao conta
  const d3 = await (await worker.fetch(pedido('GET', undefined, { caminho: '/aparelhos?k=' + CHAVE }), env5)).json();
  const vp = Object.fromEntries(d3.visitasPorPais || []);
  confere('visitas: contam todas as aberturas do app, por pais', d3.visitas === 4 && vp.BR === 3 && vp.IL === 1, JSON.stringify({ v: d3.visitas, vp }));
  confere('visitas de fora do app nao contam', d3.visitas === 4);
  const hoje3 = d3.dias[d3.dias.length - 1];
  confere('visitas aparecem no dia a dia', hoje3 && hoje3.visitas === 4, JSON.stringify(hoje3));
  // --- por dia: o que abriram e de onde (31/12)
  confere('por dia: as telas, com visitas e tempo', JSON.stringify(hoje3.telas.ajustes) === '[3,65]' && JSON.stringify(hoje3.telas.porquem) === '[1,90]', JSON.stringify(hoje3.telas));
  confere('por dia: tela inventada nao aparece', Object.keys(hoje3.telas).length === 2, JSON.stringify(hoje3.telas));
  confere('por dia: de onde vieram os acessos, os Kadishim e as pessoas novas',
    JSON.stringify(hoje3.paises) === '{"BR":3,"IL":1}' && hoje3.paisesKadish.BR === 1 && hoje3.paisesNovos.BR === 2, JSON.stringify([hoje3.paises, hoje3.paisesKadish, hoje3.paisesNovos]));
  confere('por dia: nada de aparelho nem de cidade', !JSON.stringify(d3.dias).includes(A) && !JSON.stringify(d3.dias).includes('Jerusalem'));
  const colVis = env5.DB.db.prepare("SELECT name FROM pragma_table_info('visitas')").all().map(c => c.name);
  confere('a tabela de visitas NAO tem aparelho, hora, cidade nem nome', JSON.stringify(colVis) === '["dia","pais","n"]', colVis.join(', '));
  confere('uma visita nao cria aparelho', d3.pessoas === 2, 'pessoas=' + d3.pessoas);

  const pub = await (await worker.fetch(pedido('GET'), env5)).json();
  confere('os totais publicos continuam sem uso, tempo ou aparelho', !('segundos' in pub) && !('dias' in pub) && !JSON.stringify(pub).includes(A));
}

// --- o que as tabelas das SOMAS guardam (continua sem aparelho: o numero do
// aparelho, desde a v76, mora so na tabela `aparelhos`, testada acima)
const colunas = env.DB.db.prepare("SELECT name FROM pragma_table_info('contagem')").all().map(c => c.name);
confere('nao guarda IP, aparelho nem hora',
  !colunas.some(c => /^(ip|agente|aparelho|hora|horario|usuario|nome|sessao|user_agent)$/i.test(c)),
  'colunas: ' + colunas.join(', '));
confere('guarda so o que foi prometido',
  JSON.stringify(colunas) === '["pais","nussach","tipo","lingua","dia","n"]', colunas.join(', '));
const dias = env.DB.db.prepare('SELECT DISTINCT dia FROM contagem').all().map(l => l.dia);
confere('o dia nao tem hora', dias.every(d => /^\d{4}-\d{2}-\d{2}$/.test(d)), dias.join(', '));

// --- respostas e cabecalhos
const r204 = await kadish('chabad', 'yatom', 'pt', 'BR');
confere('POST devolve 204 sem corpo', r204.status === 204);
const rGet = await worker.fetch(pedido('GET'), env);
confere('GET libera o app a ler', rGet.headers.get('Access-Control-Allow-Origin') === APP);
const rOpt = await worker.fetch(pedido('OPTIONS'), env);
confere('OPTIONS responde 204', rOpt.status === 204);
const rPut = await worker.fetch(pedido('PUT', {}), env);
confere('metodo estranho e recusado', rPut.status === 405);

// --- banco fora do ar nao derruba nada
const quebrado = { DB: { prepare() { throw new Error('banco fora do ar'); } } };
const rQuebrado = await worker.fetch(pedido('POST', { nussach: 'chabad', tipo: 'yatom', lingua: 'pt' }), quebrado);
confere('banco fora do ar: POST ainda responde', rQuebrado.status === 204);
const gQuebrado = await worker.fetch(pedido('GET'), quebrado);
confere('banco fora do ar: GET devolve erro limpo', gQuebrado.status === 500);

// --- o SQL do passo a passo tem que ser o mesmo do schema.sql
// O Erez vai COLAR o bloco do COMO-LIGAR.md no Cloudflare. Se um dia o
// schema.sql mudar e o guia nao, ele monta a tabela errada e nada funciona —
// sem mensagem de erro nenhuma. Este guarda existe so para isso.
const semComentario = t => t.replace(/--[^\n]*/g, '').replace(/\s+/g, ' ').trim();
const guia = readFileSync('contador-cloudflare/COMO-LIGAR.md', 'utf8');
// \r?\n: no Windows o git entrega o arquivo com CRLF, e a busca so por \n
// nao achava o bloco — o guarda ficava VERMELHO com os dois arquivos iguais.
const noGuia = (guia.match(/```sql\r?\n([\s\S]*?)```/) || [])[1] || '';
confere('o SQL do passo a passo e o mesmo do schema.sql',
  semComentario(noGuia) === semComentario(readFileSync('contador-cloudflare/schema.sql', 'utf8')),
  'o COMO-LIGAR.md e o schema.sql sairam de sincronia');

// --- o app nao envia nada enquanto o endereco estiver vazio
const js = readFileSync('contador.js', 'utf8');
const endereco = (js.match(/const ENDERECO_GERAL = '([^']*)'/) || [])[1];
console.log(endereco
  ? `      (o envio para o geral esta LIGADO: ${endereco})`
  : '      (o envio para o geral esta desligado: nada sai do aparelho)');

console.log(falhas ? `\n${falhas} problema(s)` : '\nVERDE: o contador geral passou em tudo');
process.exit(falhas ? 1 : 0);
