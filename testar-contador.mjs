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
        async run() { return { success: true, ...st().run(...args) }; },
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
  confere('o pais vem junto, sem cidade', linhaB[1] === 'IL' && linhaB.length === 6,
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
  confere('chave curta demais no Worker deixa a porta fechada',
    (await lista('curta', { DB: env4.DB, CHAVE_CONTADOR: 'curta' })).status === 403);

  const colAp = env4.DB.db.prepare("SELECT name FROM pragma_table_info('aparelhos')").all().map(c => c.name);
  confere('a tabela dos aparelhos guarda so o que foi prometido',
    JSON.stringify(colAp) === '["aparelho","pais","primeiro_dia","ultimo_dia","aberturas","kadishim"]',
    colAp.join(', '));
  confere('a tabela dos aparelhos NAO tem IP, hora, cidade nem nome',
    !colAp.some(c => /^(ip|agente|hora|horario|cidade|nome|usuario|user_agent)$/i.test(c)), colAp.join(', '));
  const colCid4 = env4.DB.db.prepare("SELECT name FROM pragma_table_info('cidades')").all().map(c => c.name);
  confere('a cidade continua sem aparelho', !colCid4.includes('aparelho'), colCid4.join(', '));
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
