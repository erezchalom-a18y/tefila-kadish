/**
 * testar-uso.mjs — o que o app MANDA para o contador geral (v79), medido no
 * navegador: cada pedido para o Cloudflare e interceptado e lido.
 *
 * Ele pediu (08/12) "tempo dentro do app, se leu o Kadish, de onde... o maximo
 * de informacoes relevantes". Isso mudou o que sai do aparelho, e a pergunta
 * que importa aqui e a de privacidade: SAI SO O QUE O AVISO DIZ?
 *   - sem aceitar o aviso NOVO (versao 2), nada de uso sai — nem de quem tinha
 *     aceitado o aviso velho, que passa a ver o aviso de novo;
 *   - "Apenas o essencial": nenhum numero de aparelho, nenhum uso;
 *   - aceito: a abertura leva tipo de aparelho, instalado e QUANTAS pessoas em
 *     "Por quem rezo" — e o NOME cadastrado nunca aparece em pedido nenhum;
 *   - comecar um Kadish conta uma vez por passagem; entrar no Treino conta;
 *     gravar a propria voz conta (o fato, nunca o audio);
 *   - o tempo sai ao esconder o app, so com a pagina tendo ficado visivel;
 *   - o aviso novo cabe num iPhone SE nas 8 linguas, com o botao alcancavel.
 *
 * Uso: node servidor-teste.mjs 8896 . &
 *      node testar-uso.mjs [http://127.0.0.1:8896/tefila-kadish]
 */
const pw = await import(process.env.PLAYWRIGHT_PATH || 'playwright');
const { chromium } = pw.default || pw;
const BASE = process.argv[2] || 'http://127.0.0.1:8896/tefila-kadish';
const WORKER = 'https://contador-kadish.erezchalom.workers.dev';

const nav = await chromium.launch({
  ...(process.env.CHROMIUM ? { executablePath: process.env.CHROMIUM } : {}),
  args: ['--use-fake-device-for-media-stream', '--use-fake-ui-for-media-stream', '--autoplay-policy=no-user-gesture-required'],
});
let falhas = 0;
const confere = (nome, ok, detalhe = '') => {
  console.log((ok ? 'OK    ' : 'FALHA ') + nome + (ok || !detalhe ? '' : '  — ' + detalhe));
  if (!ok) falhas++;
};
const NOME_SECRETO = 'Fulano Nome Secreto';

async function abrir({ consent, versao, memoriais, viewport = { width: 375, height: 667 }, lang = 'pt', busca = '' } = {}) {
  const ctx = await nav.newContext({ viewport });
  await ctx.grantPermissions(['microphone']);
  await ctx.addInitScript(([consent, versao, memoriais]) => {
    try {
      if (!sessionStorage.getItem('_preparado')) {
        sessionStorage.setItem('_preparado', '1');
        if (consent) localStorage.setItem('tefila_consent', consent);
        if (versao) localStorage.setItem('tefila_consent_versao', versao);
        if (memoriais) localStorage.setItem('tefila_memoriais', JSON.stringify(memoriais));
      }
    } catch (e) {}
  }, [consent, versao, memoriais]);
  const pag = await ctx.newPage();
  const enviados = [];
  await ctx.route(WORKER + '/**', async (rota) => {
    const r = rota.request();
    if (r.method() === 'POST') { try { enviados.push(JSON.parse(r.postData() || '{}')); } catch (e) { enviados.push({ cru: r.postData() }); } }
    await rota.fulfill({ status: 204, headers: { 'access-control-allow-origin': '*' } });
  });
  await ctx.route(WORKER, async (rota) => {
    const r = rota.request();
    if (r.method() === 'POST') { try { enviados.push(JSON.parse(r.postData() || '{}')); } catch (e) { enviados.push({ cru: r.postData() }); } }
    await rota.fulfill({ status: 204, headers: { 'access-control-allow-origin': '*' } });
  });
  const erros = [];
  pag.on('pageerror', e => erros.push(String(e)));
  // so o documento: as fontes do Google as vezes demoram, e a pergunta aqui e outra.
  // Quem garante que o app esta pronto e a espera do SYNC logo abaixo.
  await pag.goto(`${BASE}/engine.html?n=chabad&t=yatom&audio=mp3&lang=${lang}${busca}`, { waitUntil: 'domcontentloaded' });
  await pag.waitForFunction(() => window.SYNC && SYNC.ativo(), null, { timeout: 15000 });
  await pag.waitForTimeout(1800);
  return { ctx, pag, enviados, erros };
}
const banner = (pag) => pag.evaluate(() => document.getElementById('consentBanner').classList.contains('show'));
const esconder = (pag) => pag.evaluate(() => {
  Object.defineProperty(document, 'visibilityState', { value: 'hidden', configurable: true });
  document.dispatchEvent(new Event('visibilitychange'));
});

// ---------- 1. aparelho novo: aviso, aceite, abertura com os detalhes ----------
{
  const { ctx, pag, enviados, erros } = await abrir({ memoriais: { lista: [{ id: 'p1', name: NOME_SECRETO }, { id: 'p2', name: 'Outro Nome' }], atual: 'p1' } });
  confere('aparelho novo: o aviso de privacidade aparece', await banner(pag));
  // v82: a VISITA sai de todo mundo, sem numero de aparelho; nada mais.
  // (ela espera 3 s depois de abrir: a medida vem depois disso)
  await pag.waitForTimeout(3500);
  confere('antes de responder, so a visita sai — uma vez, sem numero de aparelho',
    enviados.length === 1 && enviados[0].evento === 'visita' && Object.keys(enviados[0]).length === 1, JSON.stringify(enviados));
  await pag.waitForTimeout(3500);   // lendo o aviso antes de responder: esse tempo NAO pode contar
  const texto = await pag.evaluate(() => document.querySelector('#consentBanner [data-i18n="consent_text"]').textContent);
  confere('o aviso diz que conta tempo, Treino e tipo de aparelho', /por quanto tempo/.test(texto) && /Treino/.test(texto) && /tipo de aparelho/.test(texto), texto);
  confere('o aviso diz que conta quantas vezes o app e aberto, sem saber quem e', /quantas vezes é aberto, sem saber quem é/.test(texto), texto);
  await pag.click('#consentAccept');
  await pag.waitForTimeout(500);
  await pag.click('#mpKadish'); await pag.waitForTimeout(300); await pag.click('#mpRezar'); await pag.waitForTimeout(300);
  const primeiraTela = enviados.find(e => e.evento === 'tela' && e.tela === 'kadish');
  confere('o tempo antes de aceitar o aviso nao conta na primeira tela', primeiraTela && primeiraTela.nova && primeiraTela.segundos <= 2,
    JSON.stringify(primeiraTela));
  const ab = enviados.find(e => e.evento === 'abriu');
  confere('aceito: a abertura sai com o numero do aparelho', !!ab && /^[0-9a-f]{12}$/.test(ab.aparelho || ''), JSON.stringify(enviados));
  confere('a abertura leva tipo de aparelho, instalado e QUANTAS pessoas cadastradas',
    ab && ab.plataforma === 'computador' && ab.instalado === false && ab.cadastrados === 2, JSON.stringify(ab));
  confere('o aceite guarda a versao 2 do aviso', await pag.evaluate(() => localStorage.getItem('tefila_consent_versao')) === '2');

  // comecar um Kadish: uma vez por passagem
  await pag.evaluate(() => { const a = document.getElementById('audioPlayer'); a.muted = true; a.currentTime = 0; return a.play().catch(() => {}); });
  await pag.waitForTimeout(1500);
  await pag.evaluate(() => document.getElementById('audioPlayer').pause());
  await pag.waitForTimeout(300);
  await pag.evaluate(() => document.getElementById('audioPlayer').play().catch(() => {}));
  await pag.waitForTimeout(800);
  await pag.evaluate(() => document.getElementById('audioPlayer').pause());
  const comecou = enviados.filter(e => e.evento === 'uso' && e.uso === 'comecou');
  confere('comecar um Kadish conta UMA vez (pausar e continuar nao conta de novo)', comecou.length === 1, JSON.stringify(comecou));

  // Treino
  await pag.click('#treinoToggle');
  await pag.waitForTimeout(400);
  confere('entrar no Treino conta', enviados.some(e => e.evento === 'uso' && e.uso === 'treino'));

  // tempo: ao esconder
  await pag.waitForTimeout(3200);
  await esconder(pag);
  await pag.waitForTimeout(400);
  const tempo = enviados.find(e => e.evento === 'tempo');
  confere('ao esconder o app, o tempo na tela sai em segundos', tempo && tempo.segundos >= 3 && tempo.segundos < 120 && tempo.aparelho === ab.aparelho, JSON.stringify(tempo));

  // telas (v80): sair do Treino e passear pelo menu — com a pagina VISIVEL de
  // novo (o passo do tempo, acima, a escondeu; escondida, o certo e contar zero)
  await pag.evaluate(() => { Object.defineProperty(document, 'visibilityState', { value: 'visible', configurable: true }); document.dispatchEvent(new Event('visibilitychange')); });
  await pag.click('#treinoToggle'); await pag.waitForTimeout(300);
  for (const id of ['mpAjustes', 'mpOnde', 'mpRezar']) { await pag.click('#' + id); await pag.waitForTimeout(1300); }
  await esconder(pag); await pag.waitForTimeout(300);
  const telas = enviados.filter(e => e.evento === 'tela');
  const vistas = [...new Set(telas.map(e => e.tela))];
  confere('as telas visitadas saem com o nome certo (kadish, treino, ajustes, onderezar)',
    ['kadish', 'treino', 'ajustes', 'onderezar'].every(t => vistas.includes(t)), JSON.stringify(telas));
  const aj = telas.filter(e => e.tela === 'ajustes');
  confere('cada visita conta uma vez, com o tempo em segundos', aj.filter(e => e.nova).length === 1 && aj.reduce((s, e) => s + e.segundos, 0) >= 1,
    JSON.stringify(aj));

  const tudo = JSON.stringify(enviados);
  confere('o NOME cadastrado em "Por quem rezo" nunca sai do aparelho', !tudo.includes('Secreto') && !tudo.includes('Outro Nome'));
  confere('nada de hora, cidade ou texto de tela nos envios', enviados.every(e => Object.keys(e).every(k => ['evento', 'aparelho', 'plataforma', 'instalado', 'cadastrados', 'segundos', 'uso', 'nussach', 'tipo', 'lingua', 'tela', 'nova'].includes(k))), tudo);
  confere('nenhum erro na pagina', erros.length === 0, erros.join(' | '));
  await ctx.close();
}

// ---------- 2. quem aceitou o aviso VELHO ----------
{
  const { ctx, pag, enviados } = await abrir({ consent: 'full' });
  confere('quem aceitou o aviso velho ve o aviso de novo', await banner(pag));
  await pag.evaluate(() => { const a = document.getElementById('audioPlayer'); a.muted = true; a.currentTime = 0; return a.play().catch(() => {}); });
  await pag.waitForTimeout(1200);
  confere('e, ate aceitar o novo, nada de uso nem abertura sai (so a visita, sem numero)',
    enviados.every(e => e.evento === 'visita' && !e.aparelho), JSON.stringify(enviados));
  await ctx.close();
}

// ---------- 3. "Apenas o essencial" ----------
{
  const { ctx, pag, enviados } = await abrir({ consent: 'minimal' });
  confere('"Apenas o essencial": o aviso nao volta', !(await banner(pag)));
  await pag.evaluate(() => { const a = document.getElementById('audioPlayer'); a.muted = true; a.currentTime = 0; return a.play().catch(() => {}); });
  await pag.waitForTimeout(1200);
  await pag.click('#treinoToggle'); await pag.waitForTimeout(300);
  await pag.waitForTimeout(3200); await esconder(pag); await pag.waitForTimeout(300);
  await pag.click('#mpAjustes'); await pag.waitForTimeout(400); await esconder(pag); await pag.waitForTimeout(300);
  confere('"Apenas o essencial": nenhum numero de aparelho, abertura, uso, tela ou tempo sai — so UMA visita, sem numero',
    enviados.filter(e => e.evento === 'visita').length === 1 && enviados.every(e => e.evento === 'visita' && !e.aparelho), JSON.stringify(enviados));
  await ctx.close();
}

// ---------- 4. gravar a propria voz (Treino com ?pratica) ----------
{
  const { ctx, pag, enviados } = await abrir({ consent: 'full', versao: '2', busca: '&pratica=1' });
  await pag.click('#treinoToggle'); await pag.waitForTimeout(700);
  await pag.click('#praticaGravar');
  await pag.waitForFunction(() => Pratica.estado().gravando, null, { timeout: 4000 }).catch(() => {});
  await pag.waitForTimeout(1200);
  await pag.click('#praticaGravar');
  await pag.waitForFunction(() => Pratica.estado().temGravacao, null, { timeout: 4000 }).catch(() => {});
  const g = enviados.filter(e => e.evento === 'uso' && e.uso === 'gravou');
  confere('gravar a propria voz conta uma vez — o fato, sem o audio', g.length === 1 && !JSON.stringify(g).includes('blob'), JSON.stringify(g));
  await ctx.close();
}

// ---------- 5. o aviso novo cabe no iPhone SE, nas 8 linguas ----------
{
  const ruins = [];
  for (const lg of ['pt', 'en', 'es', 'fr', 'it', 'de', 'ru', 'he']) {
    const { ctx, pag } = await abrir({ lang: lg, viewport: { width: 320, height: 568 } });
    const r = await pag.evaluate(() => {
      const b = document.getElementById('consentAccept').getBoundingClientRect();
      const quem = document.elementFromPoint(b.left + b.width / 2, b.top + b.height / 2);
      const ban = document.getElementById('consentBanner').getBoundingClientRect();
      return { alcanca: quem === document.getElementById('consentAccept'), topo: Math.round(ban.top), alto: Math.round(ban.height) };
    });
    if (!r.alcanca || r.topo < 0) ruins.push(lg + ' ' + JSON.stringify(r));
    await ctx.close();
  }
  confere('o aviso novo cabe num iPhone SE (320x568) nas 8 linguas, com o "OK" no ponto do dedo', !ruins.length, ruins.join(' | '));
}

await nav.close();
console.log(falhas ? `\nVERMELHO — ${falhas} falha(s)` : '\nVERDE');
process.exit(falhas ? 1 : 0);
