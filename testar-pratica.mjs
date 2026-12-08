/**
 * testar-pratica.mjs — o TREINO UNICO (v78), com um MICROFONE DE MENTIRA: o
 * Chromium grava um tom sintetizado no lugar da voz.
 *
 * Historia: v77 "Ouvir e comparar" numa tela por cima; ele achou apertada e o
 * alto sem funcionar; depois, vendo as duas barras do Treino, pediu "o treino
 * todo numa unica tela". Depois, a PROPOSTA C (03/12) com as duas regras dele:
 *   [ajustes: velocidade · repetir · ordem · seguir]   <- abertos ao entrar
 *   ✕ · ‹ Frase N de T › · ⚙
 *   ▶ Ouvir o Rabino   ● Gravar          (antes de gravar)
 *   ▶ Rabino e eu      ↺ Gravar de novo  (depois: os MESMOS dois lugares)
 *   regra 1: os dois botoes grandes nunca saem do lugar;
 *   regra 2: os ajustes recolhem no 1o Ouvir/Gravar e so o ⚙ reabre.
 *
 * Escondido ate o Erez aprovar. As perguntas, na ordem de quem usa:
 *   - sem ?pratica o Treino e o de sempre (nada disto existe);
 *   - com ?pratica, entrar no Treino JA abre a barra unica, e a barra velha
 *     (play, velocidades, repeticoes) nao esta na tela;
 *   - a frase da vez fica marcada no texto, a vista, acima da barra;
 *   - "Ouvir" toca a frase as vezes pedidas, com o respiro, e para no fim
 *     da voz; com "Seguir" passa a frase seguinte sozinho; tocar de novo para;
 *   - as palavras acendem enquanto o Rabino fala;
 *   - gravar produz audio de verdade; "Minha voz" e "Comparar" so aparecem
 *     depois; o Comparar respeita a ordem do ⚙ (Rabino primeiro / Eu primeiro);
 *   - o ⚙ mexe na MESMA velocidade e repeticao do Treino (uma conta so);
 *   - tocar numa palavra toca SO ela, e leva a frase dela;
 *   - o alto (tipo de Kadish, filtros) funciona com a barra aberta;
 *   - tudo cabe num iPhone SE, com ao menos 40% para o Kadish;
 *   - sem microfone a tela diz por que; Treino ✕ e o menu saem; 8 linguas.
 *
 * Uso: node servidor-teste.mjs 8896 . &
 *      node testar-pratica.mjs [http://127.0.0.1:8896/tefila-kadish]
 */
const pw = await import(process.env.PLAYWRIGHT_PATH || 'playwright');
const { chromium } = pw.default || pw;
const BASE = process.argv[2] || 'http://127.0.0.1:8896/tefila-kadish';

const navegador = await chromium.launch({
  ...(process.env.CHROMIUM ? { executablePath: process.env.CHROMIUM } : {}),
  args: ['--use-fake-device-for-media-stream', '--use-fake-ui-for-media-stream',
         '--autoplay-policy=no-user-gesture-required'],
});
let falhas = 0;
const confere = (nome, ok, detalhe = '') => {
  console.log((ok ? 'OK    ' : 'FALHA ') + nome + (ok || !detalhe ? '' : '  — ' + detalhe));
  if (!ok) falhas++;
};

async function abrirPagina(busca, { semMic = false, altura = 667 } = {}) {
  const ctx = await navegador.newContext({ viewport: { width: 375, height: altura } });
  await ctx.grantPermissions(['microphone']);
  // responder o aviso de privacidade antes de carregar: ele mora no pe da tela
  await ctx.addInitScript(() => { try { localStorage.setItem('tefila_consent', 'minimal'); } catch (e) {} });
  if (semMic) await ctx.addInitScript(() => {
    navigator.mediaDevices.getUserMedia = () => Promise.reject(new DOMException('negado', 'NotAllowedError'));
  });
  const pag = await ctx.newPage();
  const erros = [];
  pag.on('console', m => { if (m.type() === 'error' && !/fonts\.|ERR_CONNECTION_RESET|favicon/.test(m.text())) erros.push(m.text()); });
  pag.on('pageerror', e => erros.push(String(e)));
  await pag.goto(`${BASE}/engine.html?n=chabad&t=yatom&audio=mp3${busca}`);
  await pag.waitForFunction(() => window.SYNC && SYNC.ativo() && SYNC.passos().length > 3, null, { timeout: 15000 });
  await pag.waitForTimeout(800);
  return { ctx, pag, erros };
}
const visivel = (pag, sel) => pag.evaluate((s) => {
  const e = document.querySelector(s);
  if (!e) return false;
  const r = e.getBoundingClientRect();
  if (r.width < 2 || r.height < 2) return false;
  const x = r.left + r.width / 2, y = r.top + r.height / 2;
  if (y < 0 || y > innerHeight) return false;
  const quem = document.elementFromPoint(x, y);
  return !!quem && (quem === e || e.contains(quem));
}, sel);
const est = (pag) => pag.evaluate(() => window.Pratica.estado());
const tocar = async (pag, sel) => { await pag.locator(sel).scrollIntoViewIfNeeded(); await pag.click(sel, { timeout: 3000 }); };
const entrarNoTreino = async (pag) => {
  await pag.click('#treinoToggle');
  await pag.waitForFunction(() => !window.Pratica || Pratica.estado().aberta, null, { timeout: 6000 }).catch(() => {});
  await pag.waitForTimeout(700);
};

// ---------- 1. sem ?pratica: o Treino de sempre ----------
{
  const { ctx, pag } = await abrirPagina('');
  await entrarNoTreino(pag);
  confere('sem ?pratica: o Treino e o de sempre (o play esta la)', await visivel(pag, '#playBtn'));
  confere('sem ?pratica: a barra unica nem existe', await pag.evaluate(() => !document.getElementById('praticaBarra') && !window.Pratica));
  await ctx.close();
}

// ---------- 2. o caminho de quem usa ----------
{
  const { ctx, pag, erros } = await abrirPagina('&pratica=1');
  confere('com ?pratica: na reza nada muda (o play esta la)', await visivel(pag, '#playBtn') && !(await visivel(pag, '#praticaOuvir')));

  // a reza anda um pouco; entrar no Treino volta a primeira frase, como o
  // Treino sempre fez (checar-treino-fita: "entrar no Treino volta a primeira palavra")
  await pag.evaluate(async () => { SYNC.comecarEm(2, 0); await new Promise(r => setTimeout(r, 700)); if (typeof pause === 'function') pause(); });
  await pag.waitForTimeout(300);
  await entrarNoTreino(pag);
  let e = await est(pag);
  confere('entrar no Treino JA abre a barra unica', e.aberta && await visivel(pag, '#praticaOuvir') && await visivel(pag, '#praticaGravar'));
  const velha = [];
  for (const sel of ['#playBtn', '#restartBtn', '#speedToggle', '#repeatToggle', '#mudoToggle']) if (await visivel(pag, sel)) velha.push(sel);
  confere('a barra velha (play, velocidades, repeticoes, mudo) nao esta na tela', !velha.length, velha.join(', '));
  confere('abre na primeira frase, como o Treino sempre fez', e.k === 0, `k=${e.k}`);
  const marca = await pag.evaluate(() => {
    const m = [...document.querySelectorAll('#main .verse.pratica-frase')];
    const barra = document.querySelector('.audio-bar').getBoundingClientRect();
    const r = m[0] && m[0].getBoundingClientRect();
    const quem = r && document.elementFromPoint(r.left + r.width / 2, r.top + Math.min(20, r.height / 2));
    return { n: m.length, idx: m[0] && +m[0].dataset.idx, k: Pratica.estado().k,
             acima: !!r && r.top >= 0 && r.top + 10 < barra.top, aVista: !!quem && m[0].contains(quem),
             frase: document.getElementById('praticaFrase').textContent,
             // pergunta pelo que se VE (a cor), nao pela classe: a reza re-acende
             // a palavra dela sozinha, e o que importa e nao aparecer
             velhoAceso: [...document.querySelectorAll('#main .word.active, #main .twrd.active')]
               .filter(x => getComputedStyle(x).backgroundColor !== 'rgba(0, 0, 0, 0)').length };
  });
  confere('a frase da vez fica marcada NO TEXTO do Kadish, uma so', marca.n === 1 && marca.idx === marca.k, JSON.stringify(marca));
  confere('a frase marcada esta a vista, acima da barra', marca.acima && marca.aVista, JSON.stringify(marca));
  confere('nao sobra palavra acesa da reza', marca.velhoAceso === 0, String(marca.velhoAceso));
  confere('diz qual frase e de quantas', /^Frase 1 de \d+$/.test(marca.frase), marca.frase);
  confere('antes de gravar, o "Rabino e eu" nao ocupa a tela', !(await visivel(pag, '#praticaComparar')));
  confere('abrir o Treino pausou a reza', await pag.evaluate(() => document.getElementById('audioPlayer').paused && !state.isPlaying));

  // REGRA 2: ao entrar, os ajustes vem abertos
  confere('ao entrar no Treino os ajustes vem ABERTOS (regra 2)', (await est(pag)).ajustesAbertos &&
    await visivel(pag, '#praticaVel button') && await visivel(pag, '#praticaRep button'));
  const dica = await pag.evaluate(() => { const d = document.getElementById('praticaDica'); return { txt: d.textContent, svg: !!d.querySelector('svg') }; });
  confere('no alto dos ajustes: "Configure como desejar… toque em ⚙", com a engrenagem DESENHADA',
    /Configure como desejar/.test(dica.txt) && /toque em/.test(dica.txt) && dica.svg && !dica.txt.includes('{eng}') && await visivel(pag, '#praticaDica'),
    JSON.stringify(dica));
  const posicao = (sel) => pag.evaluate((s) => { const r = document.querySelector(s).getBoundingClientRect(); return [Math.round(r.left), Math.round(r.top)]; }, sel);
  const ouvirAntes = await posicao('#praticaOuvir'), gravarAntes = await posicao('#praticaGravar');
  const aj = await pag.evaluate(() => ({ vel: document.querySelector('#praticaVel .ativo')?.dataset.v,
    rep: document.querySelector('#praticaRep .ativo')?.dataset.v, speed: state.speed, repeatN: state.repeatN }));
  confere('o ⚙ mostra o que o Treino ja usa (.75× e 3×)', aj.vel === String(aj.speed) && aj.rep === String(aj.repeatN) && aj.repeatN === 3,
    JSON.stringify(aj));
  await tocar(pag, '#praticaRep button[data-v="2"]');
  await tocar(pag, '#praticaVel button[data-v="1"]');
  const aj2 = await pag.evaluate(() => ({ speed: state.speed, repeatN: state.repeatN,
    velhoRep: document.querySelector('#repeatToggle .active')?.dataset.rep,
    velhoVel: document.querySelector('#speedToggle .active')?.dataset.speed }));
  confere('mexer no ⚙ muda a velocidade e a repeticao do PROPRIO Treino (uma conta so)',
    aj2.speed === 1 && aj2.repeatN === 2 && aj2.velhoRep === '2' && aj2.velhoVel === '1', JSON.stringify(aj2));
  await tocar(pag, '#praticaFim button[data-v="parar"]');

  // Ouvir: 2 vezes, com respiro, e para no fim da voz (sem seguir)
  const f = await pag.evaluate(() => Pratica.frases().find(x => x.k === Pratica.estado().k));
  const vel = 1;
  await tocar(pag, '#praticaOuvir');
  await pag.waitForTimeout(400);
  e = await est(pag);
  confere('"Ouvir" comeca DENTRO da frase', e.ouvindo && e.qual === 'rabino' && !e.pausado && e.tempo >= f.start - 0.05 && e.tempo < f.end,
    `tempo ${e.tempo.toFixed(2)}, frase ${f.start.toFixed(2)}–${f.end.toFixed(2)}`);
  confere('enquanto toca, o botao vira Parar', /Parar/.test(await pag.evaluate(() => document.getElementById('praticaOuvir').textContent)));
  confere('o primeiro toque em Ouvir RECOLHE os ajustes (regra 2)', !(await est(pag)).ajustesAbertos && !(await visivel(pag, '#praticaVel button')));
  const ouvirDepois = await posicao('#praticaOuvir'), gravarDepois = await posicao('#praticaGravar');
  confere('recolher nao move os dois botoes grandes (regra 1)',
    JSON.stringify(ouvirAntes) === JSON.stringify(ouvirDepois) && JSON.stringify(gravarAntes) === JSON.stringify(gravarDepois),
    `ouvir ${ouvirAntes}→${ouvirDepois}, gravar ${gravarAntes}→${gravarDepois}`);
  const palavraAcesa = await pag.evaluate(() => [...document.querySelectorAll('#main .pratica-palavra')].map(x => +x.dataset.vi));
  confere('a palavra que o Rabino diz acende, na frase da vez', palavraAcesa.length > 0 && palavraAcesa.every(v => v === f.k), JSON.stringify(palavraAcesa));
  const dur = (f.end - f.start) / vel * 1000;
  await pag.waitForTimeout(dur - 200);
  const noRespiro = await pag.waitForFunction(() => Pratica.estado().pausado && Pratica.estado().ouvindo, null, { timeout: 1500 })
    .then(() => true).catch(() => false);
  const parouEm = (await est(pag)).tempo;
  confere('entre as repeticoes para no fim da voz e respira', noRespiro && parouEm <= f.end + 0.35 && parouEm >= f.end - 0.1,
    `parou em ${parouEm.toFixed(2)}, fim da voz ${f.end.toFixed(2)}`);
  await pag.waitForTimeout(1300);
  e = await est(pag);
  confere('e toca a frase de novo (2×)', e.ouvindo && !e.pausado && e.tempo < f.start + 1.2, JSON.stringify(e));
  await pag.waitForTimeout(dur + 600);
  e = await est(pag);
  confere('depois das 2 vezes, com "Parar", para na mesma frase', !e.ouvindo && e.pausado && e.k === f.k, JSON.stringify(e));
  confere('os ajustes NAO reabrem sozinhos quando o Rabino termina (regra 2)', !e.ajustesAbertos);
  confere('o audio da reza nao foi tocado', await pag.evaluate(() => document.getElementById('audioPlayer').paused));

  // Seguir: passa sozinho a frase seguinte; tocar de novo para
  await tocar(pag, '#praticaEngrenagem');
  await tocar(pag, '#praticaRep button[data-v="0"]');
  await tocar(pag, '#praticaFim button[data-v="seguir"]');
  await tocar(pag, '#praticaOuvir');
  await pag.waitForFunction((k) => Pratica.estado().k === k + 1 && !Pratica.estado().pausado, f.k, { timeout: (dur + 3000) }).catch(() => {});
  e = await est(pag);
  confere('com "Seguir", passa sozinho a frase seguinte e continua', e.k === f.k + 1 && e.ouvindo, JSON.stringify(e));
  await tocar(pag, '#praticaOuvir');
  await pag.waitForTimeout(300);
  e = await est(pag);
  confere('tocar de novo em "Ouvir" para tudo', !e.ouvindo && e.pausado, JSON.stringify(e));
  await tocar(pag, '#praticaAnt');
  await pag.waitForTimeout(300);

  // Gravar
  await tocar(pag, '#praticaGravar');
  await pag.waitForFunction(() => Pratica.estado().gravando, null, { timeout: 4000 }).catch(() => {});
  e = await est(pag);
  confere('gravando: o botao vira Parar e as setas travam', e.gravando && await pag.evaluate(() =>
    /Parar/.test(document.getElementById('praticaGravar').textContent) &&
    document.getElementById('praticaOuvir').disabled && document.getElementById('praticaSeg').disabled));
  await pag.waitForTimeout(1600);
  await tocar(pag, '#praticaGravar');
  await pag.waitForFunction(() => Pratica.estado().temGravacao, null, { timeout: 4000 }).catch(() => {});
  e = await est(pag);
  confere('a gravacao existe e tem som dentro', e.temGravacao && e.tamanho > 2000, `tamanho ${e.tamanho}`);
  confere('o formato e o que o aparelho grava (nao carimbado a mao)', /^audio\//.test(e.tipo || ''), e.tipo);
  const dois = await pag.evaluate(() => ({ comp: document.getElementById('praticaComparar').textContent,
    grav: document.getElementById('praticaGravar').textContent }));
  confere('depois de gravar, o lugar do Ouvir vira "Rabino e eu" e o Gravar vira "Gravar de novo"',
    await visivel(pag, '#praticaComparar') && !(await visivel(pag, '#praticaOuvir')) && /Rabino e eu/.test(dois.comp) && /de novo/.test(dois.grav),
    JSON.stringify(dois));
  const compPos = await posicao('#praticaComparar'), gravPos2 = await posicao('#praticaGravar');
  confere('os dois botoes continuam nos MESMOS lugares depois de gravar (regra 1)',
    JSON.stringify(compPos) === JSON.stringify(ouvirAntes) && JSON.stringify(gravPos2) === JSON.stringify(gravarAntes),
    `comparar ${compPos} (ouvir era ${ouvirAntes}), gravar ${gravPos2} (era ${gravarAntes})`);

  // Comparar: Rabino primeiro (padrao)
  await tocar(pag, '#praticaComparar');
  await pag.waitForTimeout(400);
  const c1 = (await est(pag)).qual;
  await pag.waitForFunction(() => Pratica.estado().qual === 'eu' && !Pratica.estado().pausado, null, { timeout: dur + 4000 }).catch(() => {});
  const c2 = (await est(pag)).qual;
  confere('"Rabino e eu" toca o Rabino e depois a minha voz', c1 === 'rabino' && c2 === 'eu', `${c1} → ${c2}`);
  // espera o Comparar ACABAR (o botao volta a dizer "Rabino e eu") antes do proximo toque
  const acabou = await pag.waitForFunction(() => !Pratica.estado().comparando, null, { timeout: 6000 }).then(() => true).catch(() => false);
  confere('quando a comparacao acaba, o botao volta na hora (sem "Parar" sobrando)', acabou &&
    /Rabino e eu/.test(await pag.evaluate(() => document.getElementById('praticaComparar').textContent)));

  // "Parar" no MEIO segundo entre as duas vozes (achado da revisao de 08/12):
  // o Rabino acabou, a minha voz ainda nao comecou — tocar em Parar ali tem de
  // impedir a segunda metade.
  await tocar(pag, '#praticaComparar');
  const noVao = await pag.waitForFunction(() => { const e = Pratica.estado(); return e.comparando && e.qual === 'rabino' && e.pausado && e.tempo > 1; },
    null, { timeout: 8000, polling: 20 }).then(() => true).catch(() => false);
  await pag.click('#praticaComparar');
  await pag.waitForTimeout(1500);
  const depoisDoVao = await est(pag);
  confere('"Parar" entre as duas vozes impede a segunda (a minha voz nao toca)', noVao && depoisDoVao.qual === 'rabino' && !depoisDoVao.comparando,
    JSON.stringify({ noVao, ...depoisDoVao }));

  // Comparar: Eu primeiro (pedido dele)
  await tocar(pag, '#praticaEngrenagem');
  await tocar(pag, '#praticaOrdem button[data-v="eu"]');
  // o rotulo e lido ANTES de tocar: tocando, o botao diz "Parar" (certo)
  const rotuloEu = await pag.evaluate(() => document.getElementById('praticaComparar').textContent);
  await tocar(pag, '#praticaComparar');
  await pag.waitForTimeout(400);
  const d1 = (await est(pag)).qual;
  await pag.waitForFunction(() => Pratica.estado().qual === 'rabino' && !Pratica.estado().pausado, null, { timeout: 6000 }).catch(() => {});
  const d2 = await est(pag);
  confere('com "Eu primeiro" no ⚙, o botao passa a dizer "Eu e o Rabino"', /Eu e o Rabino/.test(rotuloEu), rotuloEu);
  confere('com "Eu primeiro", o botao toca a minha voz e DEPOIS o Rabino', d1 === 'eu' && d2.qual === 'rabino'
    && d2.tempo >= f.start - 0.05 && d2.tempo <= f.end + 0.35, `${d1} → ${d2.qual} em ${d2.tempo.toFixed(2)}`);
  await pag.waitForTimeout(dur + 600);

  // Tocar numa palavra: so ela
  const pal = await pag.evaluate(() => {
    const fr = Pratica.frases().find(x => x.k === Pratica.estado().k);
    const fita = SYNC.fita().filter(w => w.k === fr.k);
    const w = fita[1] || fita[0];
    return { vi: w.k, wi: w.wi, start: w.start, end: w.end };
  });
  await pag.locator(`#main .twrd[data-vi="${pal.vi}"][data-wi="${pal.wi}"]`).click();
  await pag.waitForTimeout(250);
  e = await est(pag);
  const balao = await pag.evaluate(() => { const p = document.getElementById('popup'); return !!p && getComputedStyle(p).display !== 'none' && p.classList.contains('show'); });
  confere('tocar numa palavra toca SO ela (e nao abre o balao)', e.qual === 'rabino' && !e.pausado && e.tempo >= pal.start - 0.05 && e.tempo < pal.end + 0.1 && !balao,
    `tempo ${e.tempo.toFixed(2)}, palavra ${pal.start.toFixed(2)}–${pal.end.toFixed(2)}, balao ${balao}`);
  await pag.waitForTimeout(((pal.end - pal.start) / vel) * 1000 + 500);
  e = await est(pag);
  confere('e para no fim da palavra', e.pausado && e.tempo <= pal.end + 0.3, `parou em ${e.tempo.toFixed(2)}, fim ${pal.end.toFixed(2)}`);
  confere('a gravacao continua (e a mesma frase)', e.temGravacao);
  // palavra de OUTRA frase leva a frase dela
  const outra = await pag.evaluate(() => { const k = Pratica.estado().k + 2; return SYNC.fita().find(w => w.k === k); });
  await pag.locator(`#main .twrd[data-vi="${outra.k}"][data-wi="${outra.wi}"]`).click();
  await pag.waitForTimeout(250);
  e = await est(pag);
  confere('tocar numa palavra de outra frase leva aquela frase', e.k === outra.k && !e.temGravacao, JSON.stringify(e));
  await pag.waitForTimeout(1500);

  // cabe no iPhone SE
  const fora = [];
  for (const sel of ['#praticaSair', '#praticaAnt', '#praticaSeg', '#praticaEngrenagem', '#praticaOuvir', '#praticaGravar', '#menuPe button']) {
    if (!(await visivel(pag, sel))) fora.push(sel);
  }
  confere('no iPhone SE todos os botoes estao no ponto do dedo', !fora.length, fora.join(', '));
  const sobra = await pag.evaluate(() => document.querySelector('.audio-bar').getBoundingClientRect().top / innerHeight);
  confere('sobra ao menos 40% da tela para o Kadish', sobra >= 0.40, Math.round(sobra * 100) + '%');

  // O ALTO CONTINUA FUNCIONANDO
  const antes = (await est(pag)).total;
  await pag.click('#kadishDerabananToggle');
  await pag.waitForTimeout(2500);
  const depois = await pag.evaluate(() => ({ e: Pratica.estado(), marcadas: document.querySelectorAll('#main .verse.pratica-frase').length,
    tipo: SYNC.atual().tipo }));
  confere('com a barra aberta, o botao do tipo de Kadish funciona', depois.tipo === 'derabanan', JSON.stringify(depois.tipo));
  confere('trocar de Kadish refaz as frases e mantem a marca no texto novo',
    depois.e.aberta && depois.e.total !== antes && depois.marcadas === 1, JSON.stringify(depois));
  const filtro = await pag.evaluate(() => {
    const b = [...document.querySelectorAll('#filtrosVaga button')].find(x => /Hebraico/.test(x.textContent));
    if (!b) return null;
    const a = getComputedStyle(document.querySelector('#main .verse .hebrew')).display;
    b.click();
    return { antes: a, depois: getComputedStyle(document.querySelector('#main .verse .hebrew')).display };
  });
  confere('com a barra aberta, os filtros do alto funcionam', !!filtro && filtro.antes !== filtro.depois, JSON.stringify(filtro));

  // Treino ✕ sai; menu sai
  await tocar(pag, '#praticaSair');
  await pag.waitForTimeout(400);
  confere('"Treino ✕" sai do Treino e volta a reza', !(await est(pag)).aberta && await visivel(pag, '#playBtn')
    && await pag.evaluate(() => !document.body.classList.contains('modo-treino') && !document.querySelector('#main .verse.pratica-frase')));
  await entrarNoTreino(pag);
  confere('entrar de novo abre a barra de novo', (await est(pag)).aberta);
  await pag.click('#menuPe button');
  await pag.waitForTimeout(500);
  confere('tocar no menu do pe nao deixa nada tocando nem gravando', await pag.evaluate(() => {
    const e = Pratica.estado(); return !e.ouvindo && !e.gravando && e.pausado; }));

  confere('nenhum erro de console', erros.length === 0, erros.slice(0, 3).join(' | '));
  await ctx.close();
}

// ---------- 3. sem microfone ----------
{
  const { ctx, pag, erros } = await abrirPagina('&pratica=1', { semMic: true });
  await entrarNoTreino(pag);
  await tocar(pag, '#praticaGravar'); await pag.waitForTimeout(500);
  const t = await pag.evaluate(() => document.getElementById('praticaEstado').textContent);
  const e = await est(pag);
  confere('sem microfone a tela diz por que, e nao fica gravando', /microfone/i.test(t) && !e.gravando, t);
  confere('sem microfone o "Ouvir" continua funcionando',
    await pag.evaluate(() => !document.getElementById('praticaOuvir').disabled));
  confere('sem microfone: nenhum erro de console', erros.length === 0, erros.join(' | '));
  await ctx.close();
}

// ---------- 4. as 8 linguas ----------
{
  const textos = {};
  for (const lg of ['pt', 'en', 'es', 'fr', 'it', 'de', 'ru', 'he']) {
    const { ctx, pag } = await abrirPagina('&pratica=1&lang=' + lg);
    await entrarNoTreino(pag);
    // frases LONGAS: palavra curta colide por acaso ("Comparar", "Frase 1 de 16")
    textos[lg] = await pag.evaluate(() => [
      document.getElementById('praticaPrivado').textContent,
      document.getElementById('praticaDica').textContent,
      document.getElementById('praticaOuvir').textContent,
      document.getElementById('pajRep').textContent,
      document.querySelector('#praticaOrdem button[data-v="eu"]').textContent,
    ]);
    await ctx.close();
  }
  const ruins = Object.entries(textos).filter(([lg, t]) => lg !== 'pt' && t.some((x, i) => x === textos.pt[i]));
  confere('o texto da barra esta nas 8 linguas (nenhuma frase em portugues fora do pt)', ruins.length === 0,
    ruins.map(([lg, t]) => lg + ': ' + t.filter((x, i) => x === textos.pt[i]).join('/')).join(', '));
}

await navegador.close();
console.log(falhas ? `\nVERMELHO — ${falhas} falha(s)` : '\nVERDE');
process.exit(falhas ? 1 : 0);
