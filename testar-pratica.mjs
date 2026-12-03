/**
 * testar-pratica.mjs — o "Ouvir e comparar" do Modo Treino (v77), com um
 * MICROFONE DE MENTIRA: o Chromium grava um tom sintetizado no lugar da voz.
 *
 * Escondido ate o Erez aprovar: so existe com ?pratica no endereco. As
 * perguntas, na ordem em que a pessoa encontra as coisas:
 *   - sem ?pratica, nada disto aparece (nem no Treino);
 *   - com ?pratica, o botao so aparece NO TREINO;
 *   - a tela abre na frase onde a reza estava, com o hebraico daquela frase;
 *   - "Ouvir o Rabino" toca DAQUELA frase e para no fim da voz dela;
 *   - gravar produz um audio de verdade, num formato que o aparelho toca;
 *   - "Ouvir a minha voz" toca a gravacao; "Rabino, depois eu" toca os dois;
 *   - trocar de frase joga a gravacao fora; o audio da reza nao e tocado;
 *   - sem microfone, a tela diz por que, e nao trava;
 *   - o menu do pe e sair do Treino fecham a tela;
 *   - o texto esta nas 8 linguas.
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
const esperar = (ms) => new Promise(r => setTimeout(r, ms));

async function abrirPagina(busca, { semMic = false } = {}) {
  const ctx = await navegador.newContext({ viewport: { width: 375, height: 667 } });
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

// ---------- 1. escondido sem ?pratica ----------
{
  const { ctx, pag } = await abrirPagina('');
  await pag.click('#treinoToggle');
  await pag.waitForTimeout(400);
  confere('sem ?pratica: o botao nao aparece nem no Treino', !(await visivel(pag, '#praticaAbrir')));
  confere('sem ?pratica: a tela nem existe', await pag.evaluate(() => !document.getElementById('praticaTela') && !window.Pratica));
  await ctx.close();
}

// ---------- 2. o caminho de quem usa ----------
{
  const { ctx, pag, erros } = await abrirPagina('&pratica=1');
  confere('com ?pratica: na reza o botao nao aparece', !(await visivel(pag, '#praticaAbrir')));
  await pag.click('#treinoToggle');
  await pag.waitForTimeout(500);
  confere('com ?pratica: no Treino o botao aparece', await visivel(pag, '#praticaAbrir'));

  // a reza chega a 3a frase e para: a tela tem de abrir nela
  const k0 = await pag.evaluate(async () => {
    const ps = SYNC.passos(); const p = ps.find(x => x.k === 2);
    SYNC.comecarEm(2, 0);
    await new Promise(r => setTimeout(r, 700));
    if (typeof pause === 'function') pause();
    return p ? p.k : -1;
  });
  await pag.waitForTimeout(300);
  await tocar(pag, '#praticaAbrir');
  await pag.waitForTimeout(300);
  let e = await est(pag);
  confere('a tela abre', e.aberta && await visivel(pag, '#praticaTitulo'));
  confere('abre na frase onde a reza estava', e.k === k0, `k=${e.k}, esperado ${k0}`);
  const textos = await pag.evaluate(() => ({
    heb: document.getElementById('praticaHeb').textContent,
    certo: verses[Pratica.estado().k].hebrew.join(' '),
    frase: document.getElementById('praticaFrase').textContent,
  }));
  confere('mostra o hebraico daquela frase', textos.heb === textos.certo && textos.heb.length > 3, textos.heb);
  confere('diz qual frase e de quantas', /^Frase 3 de \d+$/.test(textos.frase), textos.frase);
  confere('antes de gravar, "Ouvir a minha voz" esta apagado',
    await pag.evaluate(() => document.getElementById('praticaEu').disabled && document.getElementById('praticaOsDois').disabled));
  confere('abrir a tela pausou a reza', await pag.evaluate(() => document.getElementById('audioPlayer').paused && !state.isPlaying));

  // Ouvir o Rabino: toca daquela frase e para no fim da voz dela
  const f = await pag.evaluate(() => Pratica.frases().find(x => x.k === Pratica.estado().k));
  const vel = await pag.evaluate(() => state.speed);
  await tocar(pag, '#praticaRabino');
  await pag.waitForTimeout(400);
  e = await est(pag);
  confere('o Rabino comeca DENTRO da frase', e.qual === 'rabino' && !e.pausado && e.tempo >= f.start - 0.05 && e.tempo < f.end,
    `tempo ${e.tempo.toFixed(2)}, frase ${f.start.toFixed(2)}–${f.end.toFixed(2)}`);
  await pag.waitForTimeout(((f.end - f.start) / vel) * 1000 + 700);
  e = await est(pag);
  confere('o Rabino para no fim da voz da frase', e.pausado && e.tempo <= f.end + 0.35 && e.tempo >= f.end - 0.1,
    `parou em ${e.tempo.toFixed(2)}, fim da voz ${f.end.toFixed(2)}`);
  confere('o audio da reza nao foi tocado', await pag.evaluate(() => document.getElementById('audioPlayer').paused));

  // Gravar
  await tocar(pag, '#praticaGravar');
  // o microfone leva um instante para abrir; a pergunta e sobre o estado DEPOIS
  await pag.waitForFunction(() => Pratica.estado().gravando, null, { timeout: 4000 }).catch(() => {});
  e = await est(pag);
  confere('gravando: o botao vira Parar e o resto se apaga', e.gravando && await pag.evaluate(() =>
    /Parar/.test(document.getElementById('praticaGravar').textContent) &&
    document.getElementById('praticaRabino').disabled && document.getElementById('praticaSeg').disabled));
  await pag.waitForTimeout(1600);
  await tocar(pag, '#praticaGravar');
  await pag.waitForFunction(() => Pratica.estado().temGravacao, null, { timeout: 4000 }).catch(() => {});
  e = await est(pag);
  confere('a gravacao existe e tem som dentro', e.temGravacao && e.tamanho > 2000, `tamanho ${e.tamanho}`);
  confere('o formato e o que o aparelho grava (nao carimbado a mao)', /^audio\//.test(e.tipo || ''), e.tipo);
  const microfoneSolto = await pag.evaluate(() => !document.getElementById('praticaGravar').classList.contains('gravando'));
  confere('parar solta o microfone e volta o botao', microfoneSolto && !e.gravando);

  // Ouvir a minha voz
  await tocar(pag, '#praticaEu');
  await pag.waitForTimeout(700);
  e = await est(pag);
  confere('"Ouvir a minha voz" toca a gravacao', e.qual === 'eu' && (e.tempo > 0.2 || e.pausado === false), JSON.stringify(e));
  await pag.waitForTimeout(1500);

  // Rabino, depois eu
  await tocar(pag, '#praticaOsDois');
  await pag.waitForTimeout(400);
  const primeiro = (await est(pag)).qual;
  await pag.waitForTimeout(((f.end - f.start) / vel) * 1000 + 1300);
  const segundo = await est(pag);
  confere('"Rabino, depois eu" toca os dois, nessa ordem', primeiro === 'rabino' && segundo.qual === 'eu',
    `primeiro ${primeiro}, depois ${segundo.qual}`);
  await pag.waitForTimeout(1500);

  // Trocar de frase joga a gravacao fora
  await tocar(pag, '#praticaSeg');
  await pag.waitForTimeout(200);
  e = await est(pag);
  confere('a seta leva a frase seguinte', e.k === k0 + 1, `k=${e.k}`);
  confere('trocar de frase joga a gravacao da outra fora', !e.temGravacao &&
    await pag.evaluate(() => document.getElementById('praticaEu').disabled));

  // cabe na tela do iPhone SE: o ultimo botao e alcancavel
  await pag.locator('#praticaVoltar').scrollIntoViewIfNeeded();
  confere('no iPhone SE da para chegar ao "Voltar ao Treino"', await visivel(pag, '#praticaVoltar'));
  confere('o menu do pe continua por cima da tela', await visivel(pag, '#menuPe button'));

  await tocar(pag, '#praticaVoltar');
  await pag.waitForTimeout(200);
  confere('"Voltar ao Treino" fecha a tela', !(await est(pag)).aberta);

  // o menu fecha
  await tocar(pag, '#praticaAbrir');
  await pag.waitForTimeout(200);
  await pag.click('#menuPe button');
  await pag.waitForTimeout(300);
  confere('tocar no menu do pe fecha a tela', !(await est(pag)).aberta);

  // sair do Treino fecha
  if (!(await pag.evaluate(() => document.body.classList.contains('modo-treino')))) {
    await pag.click('#treinoToggle'); await pag.waitForTimeout(300);
  }
  await tocar(pag, '#praticaAbrir');
  await pag.waitForTimeout(200);
  await pag.evaluate(() => document.getElementById('treinoToggle').click());
  await pag.waitForTimeout(400);
  confere('sair do Treino fecha a tela', !(await est(pag)).aberta);

  confere('nenhum erro de console', erros.length === 0, erros.slice(0, 3).join(' | '));
  await ctx.close();
}

// ---------- 3. sem microfone ----------
{
  const { ctx, pag, erros } = await abrirPagina('&pratica=1', { semMic: true });
  await pag.click('#treinoToggle'); await pag.waitForTimeout(300);
  await tocar(pag, '#praticaAbrir'); await pag.waitForTimeout(200);
  await tocar(pag, '#praticaGravar'); await pag.waitForTimeout(500);
  const t = await pag.evaluate(() => document.getElementById('praticaEstado').textContent);
  const e = await est(pag);
  confere('sem microfone a tela diz por que, e nao fica gravando', /microfone/i.test(t) && !e.gravando, t);
  confere('sem microfone o Rabino continua funcionando',
    await pag.evaluate(() => !document.getElementById('praticaRabino').disabled));
  confere('sem microfone: nenhum erro de console', erros.length === 0, erros.join(' | '));
  await ctx.close();
}

// ---------- 4. as 8 linguas ----------
{
  const titulos = {};
  for (const lg of ['pt', 'en', 'es', 'fr', 'it', 'de', 'ru', 'he']) {
    const { ctx, pag } = await abrirPagina('&pratica=1&lang=' + lg);
    await pag.click('#treinoToggle'); await pag.waitForTimeout(300);
    titulos[lg] = await pag.evaluate(() => document.getElementById('praticaAbrirTxt').textContent);
    await tocar(pag, '#praticaAbrir'); await pag.waitForTimeout(200);
    titulos[lg] += ' | ' + await pag.evaluate(() =>
      ['praticaTitulo', 'praticaAjuda', 'praticaRabino', 'praticaVoltar'].map(i => document.getElementById(i).textContent).join(' | '));
    await ctx.close();
  }
  const pt = titulos.pt.split(' | ');
  const ruins = Object.entries(titulos).filter(([lg, t]) => lg !== 'pt' &&
    t.split(' | ').some((x, i) => x === pt[i]));
  confere('o texto da tela esta nas 8 linguas (nenhuma frase em portugues fora do pt)', ruins.length === 0,
    ruins.map(([lg]) => lg).join(', '));
}

await navegador.close();
console.log(falhas ? `\nVERMELHO — ${falhas} falha(s)` : '\nVERDE');
process.exit(falhas ? 1 : 0);
