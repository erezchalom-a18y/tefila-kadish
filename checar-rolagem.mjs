/**
 * checar-rolagem.mjs — a tela DESCE junto com o Kadish? (08/12)
 *
 * Ele: "quando aperto o play nao vai descendo de linha... o texto nao desce
 * conforme o andamento do kadish". Estava certo, e nenhuma checagem tocava o
 * Kadish e olhava a ROLAGEM: a camera do SYNC mirava so o hebraico (.word), e
 * desde que o app abre so com a transliteracao o hebraico fica escondido, sem
 * lugar na tela — a pagina ficava parada e a palavra acesa sumia embaixo.
 *
 * A pergunta, medida no ponto da tela e nao no codigo: tocando o Kadish, a
 * palavra acesa VISIVEL fica dentro da faixa de leitura (entre 10% e 75% da
 * altura) e a pagina desce? Em cada combinacao de camadas (so transliteracao,
 * que e como o app abre; so hebraico; so traducao; as tres), no iPhone e no
 * computador, na reza e no Treino.
 *
 * Uso: node servidor-teste.mjs 8896 . &
 *      node checar-rolagem.mjs [http://127.0.0.1:8896/tefila-kadish] [arquivo.html]
 * (o segundo argumento serve a prova: rodar contra a copia de antes do conserto
 *  tem de dar VERMELHO.)
 */
const pw = await import(process.env.PLAYWRIGHT_PATH || 'playwright');
const { chromium } = pw.default || pw;
const BASE = process.argv[2] || 'http://127.0.0.1:8896/tefila-kadish';
const ARQ = process.argv[3] || 'engine.html';

const nav = await chromium.launch({
  ...(process.env.CHROMIUM ? { executablePath: process.env.CHROMIUM } : {}),
  args: ['--autoplay-policy=no-user-gesture-required'],
});
let falhas = 0;
const confere = (nome, ok, detalhe = '') => {
  console.log((ok ? 'OK    ' : 'FALHA ') + nome + (ok || !detalhe ? '' : '  — ' + detalhe));
  if (!ok) falhas++;
};

// camadas: o estado de cada filtro do alto (Normal / Ocultar), aplicado pela
// mesma porta que a pessoa usa (aplicarCamada), antes de tocar
const CASOS = [
  ['so transliteracao (como o app abre)', null],
  ['so hebraico', { heb: 'normal', tr: 'hidden', pt: 'hidden' }],
  ['so traducao', { heb: 'hidden', tr: 'hidden', pt: 'normal' }],
  ['as tres', { heb: 'normal', tr: 'normal', pt: 'normal' }],
];
const TELAS = [['iPhone', { width: 390, height: 844 }, true], ['computador', { width: 1280, height: 800 }, false]];

async function medir(vp, mobile, camadas, treino) {
  const ctx = await nav.newContext({ viewport: vp, isMobile: mobile, hasTouch: mobile });
  await ctx.addInitScript(() => { try { localStorage.setItem('tefila_consent', 'minimal'); } catch (e) {} });
  const p = await ctx.newPage();
  const erros = []; p.on('pageerror', e => erros.push(e.message));
  await p.goto(`${BASE}/${ARQ}?n=chabad&t=derabanan&audio=mp3`, { waitUntil: 'domcontentloaded' });
  await p.waitForFunction(() => window.SYNC && SYNC.ativo(), null, { timeout: 20000 });
  await p.waitForTimeout(1200);
  // no Treino cada frase toca 3 vezes, devagar: em 20 s a reza mal sai da
  // primeira linha e nao ha o que rolar. Sem repeticao ele anda pelos versos.
  if (treino) { await p.click('#treinoToggle'); await p.waitForTimeout(500);
    await p.evaluate(() => document.querySelector('#repeatToggle [data-rep="0"]').click()); }
  if (camadas) {
    await p.evaluate((c) => { for (const [k, v] of Object.entries(c)) aplicarCamada(k, v); }, camadas);
    // a camada pedida tem de ter VALIDO: sem esta pergunta, um nome errado nao
    // aplicaria nada e o caso mediria a tela de sempre (aconteceu na 1a versao)
    const ok = await p.evaluate((c) => Object.entries(c).every(([k, v]) => estadoCamada[k] === v), camadas);
    if (!ok) { await ctx.close(); return { amostras: [{ y: 0, topo: null, alt: 1, t: 0 }], erros: ['a camada pedida nao foi aplicada'] }; }
  }
  await p.waitForTimeout(300);
  await p.evaluate(() => window.scrollTo(0, 0));
  // tocar pelo botao, como a pessoa — e esperar os 3 s em que a camera respeita
  // o dedo que acabou de tocar na tela
  if (treino) await p.evaluate(() => { if (typeof play === 'function') play(); });
  else await p.click('#playBtn');
  const amostras = [];
  for (let i = 0; i < 6; i++) {
    await p.waitForTimeout(3500);
    amostras.push(await p.evaluate(() => {
      const ac = [...document.querySelectorAll('.word.active, .twrd.active, .phrase.active')].find(e => e.getClientRects().length);
      const alvo = ac || document.querySelector('.verse.active-verse, .verse.playing');
      const r = alvo ? alvo.getBoundingClientRect() : null;
      return { y: Math.round(scrollY), topo: r ? Math.round(r.top + r.height / 2) : null, alt: innerHeight, t: +document.getElementById('audioPlayer').currentTime.toFixed(1) };
    }));
  }
  await ctx.close();
  return { amostras, erros };
}

for (const [nomeTela, vp, mobile] of TELAS) {
  for (const [nomeCaso, camadas] of CASOS) {
    for (const treino of [false, true]) {
      if (treino && nomeCaso !== 'so transliteracao (como o app abre)') continue;   // o Treino abre limpo: so transliteracao
      const { amostras, erros } = await medir(vp, mobile, camadas, treino);
      const depois = amostras.slice(1);   // a primeira amostra cai nos 3 s de respeito ao dedo
      const fora = depois.filter(a => a.topo === null || a.topo < a.alt * 0.10 || a.topo > a.alt * 0.75);
      const desceu = amostras[amostras.length - 1].y > amostras[0].y + 40;
      const rotulo = `${nomeTela} · ${treino ? 'Treino' : 'reza'} · ${nomeCaso}`;
      confere(`${rotulo}: a pagina desce e a palavra fica na faixa de leitura`, desceu && !fora.length && !erros.length,
        amostras.map(a => `t${a.t}/y${a.y}/meio${a.topo}`).join(' ') + (erros.length ? ' ERRO: ' + erros[0] : ''));
    }
  }
}

await nav.close();
console.log(falhas ? `\nVERMELHO — ${falhas} falha(s)` : '\nVERDE: a tela desce junto com o Kadish');
process.exit(falhas ? 1 : 0);
