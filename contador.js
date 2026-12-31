/**
 * contador.js — conta quantos Kadishim foram ditos.
 *
 * Oculto para quem reza: nao aparece nada na tela do app. Quem ve e o Erez, em
 * contador.html (ou em engine.html?contador=1, que imprime no console).
 *
 * DUAS PARTES, e so a primeira funciona hoje:
 *
 * 1. LOCAL — fica no proprio aparelho (localStorage). Nao sai dali, nao passa
 *    por servidor nenhum, nao identifica ninguem. Funciona ja, offline, sem
 *    depender de nada. Conta por nussach, por tipo, por lingua e por dia.
 *
 * 2. GERAL (total, por pais, por lingua) — precisa de um servico fora do
 *    GitHub Pages, que so serve arquivo e nao guarda nada. Esta pronto aqui,
 *    desligado: enquanto ENDERECO_GERAL for string vazia, nada e enviado.
 *    Ver RELATORIO-CONTADOR.md para as opcoes e o que cada uma custa.
 *
 * O NUMERO DO APARELHO (02/12, v76) — decisao dele: "quantas pessoas
 * acessaram, quantos acessos de cada pessoa". Quem tocou "OK, prosseguir" no
 * aviso de privacidade ganha um numero SORTEADO aqui mesmo (12 letras hexa,
 * `tefila_aparelho`), que vai junto com cada Kadish e com cada abertura do app.
 * O numero nao diz quem e a pessoa: nao sai do nome, do telefone nem de nada.
 * Quem tocou "Apenas o essencial" (ou ainda nao respondeu) NAO ganha numero —
 * e a pergunta e feita a cada envio, nunca guardada de antemao.
 *
 * O USO DO APP (08/12, v79) — decisao dele: "tempo dentro do app, se leu o
 * Kadish, de onde... o maximo de informacoes relevantes". Com o mesmo numero
 * sorteado vao tambem: o TEMPO com o app na tela (soma de segundos, enviada ao
 * esconder o app e a cada 5 minutos), o TIPO de aparelho (iphone, ipad, android,
 * computador), se o app esta INSTALADO na tela inicial, quando um Kadish e
 * COMECADO, quando se entra no TREINO, quando se GRAVA a propria voz, e QUANTAS
 * pessoas ha em "Por quem rezo" (o numero; o nome nunca sai do aparelho).
 * O aviso de privacidade mudou para dizer isso, e por isso quem tinha aceitado
 * o aviso VELHO e perguntado de novo: o numero so existe com o aceite da
 * versao 2 (`tefila_consent_versao`).
 *
 * Um Kadish so e contado quando a pessoa chega ao FIM: o audio precisa passar
 * de 90% do ultimo verso. Abrir o app e fechar nao conta. Ouvir de novo o mesmo
 * Kadish conta de novo — sao dois Kadishim ditos.
 */
(function (raiz) {
  const CHAVE = 'tefila_contador';
  // O endereco do contador geral no Cloudflare. VAZIO = nada sai do aparelho.
  // Para ligar, ponha aqui o endereco que o Cloudflare deu, entre as aspas —
  // algo como 'https://contador-kadish.SEU-NOME.workers.dev'.
  // Passo a passo em contador-cloudflare/COMO-LIGAR.md.
  const ENDERECO_GERAL = 'https://contador-kadish.erezchalom.workers.dev';   // ligado em 03/12

  function ler() {
    try {
      const cru = localStorage.getItem(CHAVE);
      const d = cru ? JSON.parse(cru) : null;
      return (d && typeof d === 'object') ? d : vazio();
    } catch (e) { return vazio(); }
  }
  const vazio = () => ({ total: 0, nussach: {}, tipo: {}, lingua: {}, dia: {}, primeiro: null, ultimo: null });

  function gravar(d) {
    try { localStorage.setItem(CHAVE, JSON.stringify(d)); } catch (e) {}
  }

  const conta = (obj, k) => { if (k) obj[k] = (obj[k] || 0) + 1; };

  // ---- o numero do aparelho (v76) ----
  const CHAVE_APARELHO = 'tefila_aparelho';
  const APARELHO = /^[0-9a-f]{12}$/;
  /** O numero deste aparelho, ou null. Null SEMPRE que a pessoa nao tiver
   *  tocado "OK, prosseguir" — e nesse caso nem e sorteado. */
  // A versao do aviso de privacidade que a pessoa aceitou. A 1 (v76) falava
  // so de aberturas; a 2 (v79) fala de tempo, tipo de aparelho e uso. Quem
  // aceitou a 1 nao ganha os envios da 2 sem aceitar de novo.
  const VERSAO_DO_AVISO = '2';
  function aceitou() {
    try {
      return localStorage.getItem('tefila_consent') === 'full' &&
             localStorage.getItem('tefila_consent_versao') === VERSAO_DO_AVISO;
    } catch (e) { return false; }
  }
  /** O aviso precisa aparecer? Nunca respondido, ou aceito numa versao velha. */
  function precisaDoAviso() {
    try {
      const c = localStorage.getItem('tefila_consent');
      return !c || (c === 'full' && localStorage.getItem('tefila_consent_versao') !== VERSAO_DO_AVISO);
    } catch (e) { return false; }
  }
  function aceitar() {
    try { localStorage.setItem('tefila_consent', 'full'); localStorage.setItem('tefila_consent_versao', VERSAO_DO_AVISO); } catch (e) {}
    // o tempo ANTES do aceite nao e contado: a tela de agora recomeca do zero,
    // como visita nova (revisao de 08/12)
    if (telaAtual) { telaInicio = visivel() ? Date.now() : null; telaNova = true; }
  }

  function aparelho() {
    try {
      if (!aceitou()) return null;
      let id = localStorage.getItem(CHAVE_APARELHO);
      if (!id || !APARELHO.test(id)) {
        const b = new Uint8Array(6);
        crypto.getRandomValues(b);
        id = Array.from(b, x => x.toString(16).padStart(2, '0')).join('');
        localStorage.setItem(CHAVE_APARELHO, id);
      }
      return id;
    } catch (e) { return null; }
  }

  /** Registra um Kadish dito ate o fim. */
  function registrar({ nussach, tipo, lingua, quando }) {
    const d = ler();
    const agora = quando || new Date().toISOString();
    d.total++;
    conta(d.nussach, nussach);
    conta(d.tipo, tipo);
    conta(d.lingua, lingua);
    conta(d.dia, agora.slice(0, 10));
    if (!d.primeiro) d.primeiro = agora;
    d.ultimo = agora;
    gravar(d);
    const ap = aparelho();
    enviar(ap ? { nussach, tipo, lingua, aparelho: ap } : { nussach, tipo, lingua });
    return d;
  }

  // ---- o que a abertura leva junto (v79) ----
  /** O tipo de aparelho, grosso: nunca modelo nem versao. */
  function plataforma() {
    try {
      const ua = navigator.userAgent || '';
      if (/iPad/.test(ua) || (/Macintosh/.test(ua) && navigator.maxTouchPoints > 1)) return 'ipad';
      if (/iPhone|iPod/.test(ua)) return 'iphone';
      if (/Android/.test(ua)) return 'android';
      if (/Windows|Macintosh|Linux|CrOS/.test(ua)) return 'computador';
    } catch (e) {}
    return 'outro';
  }
  /** Aberto como app instalado na tela inicial (e nao numa aba do navegador)? */
  function instalado() {
    try { return !!((window.matchMedia && matchMedia('(display-mode: standalone)').matches) || navigator.standalone === true); }
    catch (e) { return false; }
  }
  /** QUANTAS pessoas ha em "Por quem rezo". So o numero: o nome nao sai daqui. */
  function cadastrados() {
    try {
      const d = JSON.parse(localStorage.getItem('tefila_memoriais') || 'null');
      if (d && Array.isArray(d.lista)) return Math.min(d.lista.length, 50);
      const antigo = JSON.parse(localStorage.getItem('tefila_memorial') || 'null');
      return antigo && antigo.name ? 1 : 0;
    } catch (e) { return 0; }
  }

  // ---- o tempo com o app na tela (v79) ----
  // Conta so enquanto a pagina esta VISIVEL. Envia ao esconder (trocar de app,
  // bloquear a tela, fechar) e a cada 5 minutos — no iPhone uma aba escondida
  // pode ser morta sem aviso, e o que nao foi enviado se perderia.
  let inicioVisivel = null, relogioTempo = null;
  const LIMITE_PEDACO = 6 * 60;   // 5 min do relogio + folga
  function enviarTempo() {
    if (inicioVisivel === null) return;
    const agora = Date.now();
    const seg = Math.round((agora - inicioVisivel) / 1000);
    inicioVisivel = (typeof document !== 'undefined' && document.visibilityState === 'visible') ? agora : null;
    const ap = aparelho();
    // O envio e a cada 5 min com a pagina visivel; um pedaco bem maior que isso
    // so acontece quando o computador DORMIU com a aba "visivel" (fechar a tampa
    // nem sempre avisa). Esse tempo nao foi de uso: vai fora (revisao de 08/12).
    if (!ap || seg < 3 || seg > LIMITE_PEDACO) return;
    enviar({ evento: 'tempo', aparelho: ap, segundos: seg });
  }
  function medirTempo() {
    if (relogioTempo || typeof document === 'undefined') return;
    inicioVisivel = document.visibilityState === 'visible' ? Date.now() : null;
    document.addEventListener('visibilitychange', () => {
      if (document.visibilityState === 'visible') { if (inicioVisivel === null) inicioVisivel = Date.now(); }
      else enviarTempo();
    });
    addEventListener('pagehide', enviarTempo);
    relogioTempo = setInterval(() => { if (document.visibilityState === 'visible') enviarTempo(); }, 5 * 60 * 1000);
  }

  // ---- em que tela, e por quanto tempo (v80) ----
  // Ele: "em que paginas, por quanto tempo". A tela de agora e o tempo nela,
  // contado so com a pagina VISIVEL. O pedaco sai ao trocar de tela, ao
  // esconder o app e a cada 5 minutos; "nova" marca a primeira vez que aquela
  // entrada na tela e enviada (e o que soma uma visita).
  let telaAtual = null, telaInicio = null, telaNova = false, telaLigada = false;
  const visivel = () => typeof document === 'undefined' || document.visibilityState === 'visible';
  function enviarTela() {
    if (!telaAtual) return;
    const agora = Date.now();
    let seg = telaInicio === null ? 0 : Math.round((agora - telaInicio) / 1000);
    if (seg > LIMITE_PEDACO) seg = 0;   // dormiu: conta a visita, nao o sono
    telaInicio = visivel() ? agora : null;
    const ap = aparelho();
    if (!ap) { telaNova = false; return; }
    if (!seg && !telaNova) return;
    enviar({ evento: 'tela', aparelho: ap, tela: telaAtual, segundos: seg, nova: telaNova });
    telaNova = false;
  }
  function ligarTela() {
    if (telaLigada || typeof document === 'undefined') return;
    telaLigada = true;
    document.addEventListener('visibilitychange', () => {
      if (document.visibilityState === 'visible') { if (telaAtual && telaInicio === null) telaInicio = Date.now(); }
      else enviarTela();
    });
    addEventListener('pagehide', enviarTela);
    setInterval(() => { if (visivel()) enviarTela(); }, 5 * 60 * 1000);
  }
  /** A pessoa foi para outra tela. A mesma tela de novo nao conta outra visita. */
  function tela(nome) {
    if (!nome || nome === telaAtual) return;
    enviarTela();
    telaAtual = nome; telaNova = true; telaInicio = visivel() ? Date.now() : null;
    ligarTela();
  }

  // ---- toda visita (v82) ----
  // Ele: "quantos acessaram, mesmo que so para ver". Sai de TODO mundo — tambem
  // de quem nao respondeu ao aviso ou tocou "Apenas o essencial" — e por isso
  // SEM numero de aparelho: so "abriu o app", e o Cloudflare poe o pais e o dia.
  // Espera 3 segundos: se a pagina se recarregar sozinha para buscar a versao
  // nova, ou a pessoa fechar na hora, nao conta (uma visita, nao duas).
  let visitaMarcada = false;
  function visitou() {
    if (visitaMarcada) return;
    visitaMarcada = true;
    setTimeout(() => {
      if (typeof document !== 'undefined' && document.visibilityState === 'hidden') {
        // abriu escondida (aba de fundo): conta quando aparecer
        const quando = () => { if (document.visibilityState === 'visible') { document.removeEventListener('visibilitychange', quando); enviar({ evento: 'visita' }); } };
        document.addEventListener('visibilitychange', quando);
        return;
      }
      enviar({ evento: 'visita' });
    }, 3000);
  }

  /** Um uso do app: 'comecou' (um Kadish), 'treino', 'gravou'. Sem numero, nada sai. */
  function uso(qual) {
    const ap = aparelho();
    if (!ap) return false;
    enviar({ evento: 'uso', aparelho: ap, uso: qual });
    return true;
  }

  /** Uma abertura do app (v76). So conta com numero de aparelho — sem ele,
   *  uma abertura solta nao diz nada a ninguem, e nao sai. Uma vez por
   *  carregamento: o `_contouAbertura` impede que o aceite do aviso, chegando
   *  depois do carregamento, conte a mesma abertura duas vezes. */
  let contouAbertura = false;
  function abriu() {
    if (contouAbertura) return false;
    const ap = aparelho();
    if (!ap) return false;
    contouAbertura = true;
    enviar({ evento: 'abriu', aparelho: ap, plataforma: plataforma(), instalado: instalado(), cadastrados: cadastrados() });
    medirTempo();
    return true;
  }

  /** So envia se alguem tiver posto um endereco. Falha em silencio de proposito:
   *  o contador nunca pode atrapalhar quem esta rezando. */
  function enviar(dados) {
    if (!ENDERECO_GERAL) return;
    try {
      const corpo = JSON.stringify(dados);
      if (navigator.sendBeacon) navigator.sendBeacon(ENDERECO_GERAL, corpo);
      else fetch(ENDERECO_GERAL, { method: 'POST', body: corpo, keepalive: true }).catch(() => {});
    } catch (e) {}
  }

  /**
   * Liga o contador a um elemento de audio e a lista de versos do sync.
   * Conta quando o audio passa de 90% do ultimo verso, uma vez por passagem.
   */
  /** Conta um Kadish quando a voz passa de 90% do ultimo verso.
   *
   *  ESTA FUNCAO E CHAMADA OUTRA VEZ A CADA TROCA DE KADISH (o `montar()` do
   *  engine.html a chama no fim). Ate 15/09 ela so ACRESCENTAVA escutas e nunca
   *  tirava as de antes — entao quem olhasse tres nussachim antes de rezar
   *  contava a MESMA reza tres vezes. Medido no navegador: tres trocas e uma
   *  reza davam `total: 3`.
   *
   *  Ninguem via, e nao havia como ver: nada disso aparece na tela de quem reza,
   *  o `testar-contador.mjs` so prova o worker do Cloudflare, e o numero errado
   *  so existiria no aparelho de quem usou. E o mesmo formato do `temState` e do
   *  `canPlayType` — um caminho que nenhuma checagem visitava —, com um
   *  agravante: aqui o defeito nao quebra nada, so MENTE.
   *
   *  O conserto e guardar a escuta no proprio elemento de audio e tirar a
   *  anterior antes de por a nova. Uma conta so.
   */
  function vigiar(audio, versos, contexto) {
    if (!audio || !versos || !versos.length) return;

    // Fora a de agora. O `_contadorOlhar` mora no elemento, entao sobrevive a
    // troca de src — que e exatamente quando o defeito acontecia.
    if (audio._contadorOlhar) {
      audio.removeEventListener('timeupdate', audio._contadorOlhar);
      audio.removeEventListener('ended', audio._contadorOlhar);
    }
    if (audio._contadorComeco) audio.removeEventListener('playing', audio._contadorComeco);

    const fim = versos[versos.length - 1].end;
    const gatilho = versos[0].start + (fim - versos[0].start) * 0.9;
    let jaContou = false, jaComecou = false;
    const olhar = () => {
      if (audio.currentTime < gatilho) { jaContou = false; return; }   // voltou: pode contar de novo
      jaComecou = false;   // chegou ao fim: a proxima vez do comeco e outro Kadish comecado
      if (jaContou) return;
      jaContou = true;
      registrar(contexto());
    };
    // v79: "comecou um Kadish" = o audio tocando a partir do comeco (ate 1,5 s
    // depois da primeira palavra). Uma vez por passagem: pausar e continuar nao
    // conta de novo. Comparado com os que chegam ao fim, diz quantos param no meio.
    const comeco = () => {
      if (jaComecou || audio.currentTime > versos[0].start + 1.5) return;
      jaComecou = true;
      uso('comecou');
    };
    audio._contadorComeco = comeco;
    audio.addEventListener('playing', comeco);
    audio._contadorOlhar = olhar;
    audio.addEventListener('timeupdate', olhar);
    audio.addEventListener('ended', olhar);
  }

  function resumo() {
    const d = ler();
    const ordena = o => Object.entries(o).sort((a, b) => b[1] - a[1]);
    return {
      total: d.total,
      porNussach: ordena(d.nussach),
      porTipo: ordena(d.tipo),
      porLingua: ordena(d.lingua),
      dias: Object.keys(d.dia).length,
      primeiro: d.primeiro,
      ultimo: d.ultimo,
      geralLigado: !!ENDERECO_GERAL,
    };
  }

  function zerar() { try { localStorage.removeItem(CHAVE); } catch (e) {} }

  /** Le os totais de todo mundo. null quando o geral esta desligado ou fora do ar. */
  async function geral() {
    if (!ENDERECO_GERAL) return null;
    try {
      const r = await fetch(ENDERECO_GERAL, { cache: 'no-cache' });
      if (!r.ok) return null;
      return await r.json();
    } catch (e) { return null; }
  }

  raiz.Contador = { registrar, vigiar, resumo, ler, zerar, geral, abriu, visitou, aparelho, uso, tela, aceitar, aceitou,
                    precisaDoAviso, plataforma, instalado, cadastrados, ENDERECO_GERAL };
})(typeof window !== 'undefined' ? window : globalThis);

if (typeof module !== 'undefined' && module.exports) module.exports = globalThis.Contador;
