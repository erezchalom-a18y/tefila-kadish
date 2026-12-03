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
  function aparelho() {
    try {
      if (localStorage.getItem('tefila_consent') !== 'full') return null;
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
    enviar({ evento: 'abriu', aparelho: ap });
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

    const fim = versos[versos.length - 1].end;
    const gatilho = versos[0].start + (fim - versos[0].start) * 0.9;
    let jaContou = false;
    const olhar = () => {
      if (audio.currentTime < gatilho) { jaContou = false; return; }   // voltou: pode contar de novo
      if (jaContou) return;
      jaContou = true;
      registrar(contexto());
    };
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

  raiz.Contador = { registrar, vigiar, resumo, ler, zerar, geral, abriu, aparelho, ENDERECO_GERAL };
})(typeof window !== 'undefined' ? window : globalThis);

if (typeof module !== 'undefined' && module.exports) module.exports = globalThis.Contador;
