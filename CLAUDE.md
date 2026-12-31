# Kadish — regras de operação

App de Kadish com áudio do rabino sincronizado palavra a palavra.
8 combinações: {ashkenaz, chabad, sefard, sefaradi} × {yatom, derabanan}.
Dados em sync/*.json; áudios cortados em tefila-audio/; originais em "audio completo/".
O dono é o Erez, não-técnico, opera do iPad. Fale simples, em português.

## Checagens (rodar antes e depois de qualquer mudança)

- node checar.mjs         → estrutura, contagem, ritmo. Tem que dar VERDE nos 8.
- node checar-ritos.mjs   → marcas de rito. Tem que dar VERDE nos 8.
- node testar-app.mjs     → o app num Chromium: 8 combinações × 2 formatos.
- node testar-linguas.mjs → a tela inteira nas 8 línguas. VERDE nas 8. Desde
  01/09 confere também que **toda chave data-i18n da tela existe nas 8 tabelas** —
  o applyI18n ignora em silêncio a chave que falta, e o português do HTML fica
  na tela sem nada acusar. Foi assim que "Voz do dispositivo" e "Silencioso"
  ficaram em português nas 8 desde sempre.
- node checar-cabecalho.mjs → o cabeçalho fecha ao dar play e volta quando ele
  para. A pergunta que importa é a quinta: **pausa de 3s, play, espera 11s — o
  cabeçalho tem de continuar FECHADO.** O relógio dos 10 segundos é armado na
  pausa, e se ninguém o desarmar no play o menu abre sozinho no meio da reza.
  Com `--provar` ela planta a versão ingênua do código por fora e exige que o
  defeito apareça — e isso é uma rodada A MAIS, não a troca do veredito.
- node testar-camadas.mjs → os três filtros de texto e as três linhas do ⚙.
  A pergunta que importa: **os dois dizem a mesma coisa?** Este projeto já pagou
  caro por duas contas para a mesma pergunta — e desde 25/10 ela é cobrada nos
  DOIS sentidos (tocar no filtro move o ⚙, tocar no ⚙ move o filtro). Confere
  também o ciclo Normal → Destaque → Ocultar, que só uma camada fica em
  destaque, que a escolha sobrevive a recarregar, que aparelho novo abre **só
  com a transliteração**, que o último filtro aceso não apaga, que **nas 8
  línguas sobra ao menos uma linha de texto na tela** (em alemão não há
  transliteração: sem essa guarda a tela ficaria em branco) e que a
  transliteração sozinha é maior do que quando divide a tela.
- node checar-menu.mjs → a fileira de menus do pé e **o caminho de volta ao
  Kadish**. A pergunta que importa é a terceira: **rolado até o fim de cada
  painel, quem está no ponto do dedo?** — por `elementFromPoint`, nunca pelo
  `z-index` escrito no CSS. Cobra também que dois itens não digam a mesma coisa,
  que o rótulo não caia abaixo de 12px, que a fileira caiba numa linha nas 8
  línguas, que o aceso diga onde você está (e volte ao Kadish quando o painel
  fecha pelo ×) e que a última linha de conteúdo do painel não nasça debaixo do
  menu. Com `--provar` ela devolve o menu ao `z-index: 61` da v65 e exige
  vermelho — acusa 8.
- node testar-opiniao.mjs → o "Sua opinião" das Ajustes. Com o
  `ENDERECO_OPINIAO` vazio a seção não pode estar na tela; com `--provar` ela
  volta e tem de funcionar, inclusive com o destino respondendo ERRO — e ali a
  pergunta que importa é se o app **deixa de dizer "recebido"** e **não apaga o
  que a pessoa escreveu**.
- node testar-dedicatoria.mjs → o "Em memória de" e o convite que o substitui
  quando está vazio: aparece nas 8 línguas (e não em português nas 8), fica
  antes do primeiro verso, nunca aparecem os dois, some ao preencher o nome e
  volta ao apagá-lo.
- node testar-telas.mjs   → 7 tamanhos de tela, em pé e deitado, **nos DOIS modos**
  (reza e treino, no mesmo carregamento). VERDE nas 14 medidas. Desde 01/09 ele
  aperta o Treino: media só a reza, e por isso ninguém via que no iPhone deitado
  o treino deixava só 52% da tela para o Kadish — abaixo do piso de 60%.
  Desde 02/09 ele também **ROLA a página 900px e cobra que a barra de cima
  fique**. Nenhuma checagem rolava, e foi por isso que a barra nunca ter grudado
  no celular passou despercebido por semanas.
- node testar-treino.mjs  → Modo Treino e repetição, verso a verso.
- node testar-revisar.mjs → a página de revisão das línguas (revisar.html).
- node testar-contador.mjs → o contador geral do Cloudflare, sem gastar nada.
- node testar-portugues.mjs → o português que o Erez decidiu, nos 8, na tela e
  no arquivo. Não tem lista escrita à mão: lê os recados dele em revisoes/pt-*.txt.
- node checar-sincronia.mjs → a sincronia dos 8 num comando só, sem navegador:
  verso errado · fora da voz · colada · partida · muda · engolindo · corrida, e
  quanto concorda com o que o Whisper ouviu. É o "testar tudo" que o Erez pediu.
  A coluna que MAIS importa é a primeira, e ela é de 24/08: **verso errado** =
  a palavra é ouvida num verso e mostrada noutro. É a queixa dele, na letra
  dele: "yishtabah continua falado na linha 8 e aparecendi na linha 9". As
  outras seis só sabem ONDE há voz; essa é a única que sabe QUAL palavra soa.
  Tem que dar ZERO nos 8. Em 24/08 dava 83.
  Um apontamento sobrevive de propósito, e é o Whisper errando: no
  sefard_derabanan ele corta o "amên" do verso 7 aos 26,50 e começa o "Yehê"
  ali. O sinal diz outra coisa — o bloco do amên vai de 26,16 a 26,54 e a voz
  seguinte só abre aos 27,76, que é onde o Yehê está. É o mesmo caso do
  chabad_yatom, onde o Erez ancorou de ouvido e provou o ponto. Não afrouxei a
  conta para zerar isso: a coluna acusa, e quem julga é o ouvido dele. Se a
  transcrição for refeita, este número pode ir e voltar entre 0 e 1.
- node medir-fim-da-voz.py → escreve fim-da-voz.json: onde a VOZ de cada verso
  acaba. Rodar de novo se um áudio ou um sync mudar. Só lê sinal/ e sync/.
- node trava-sincronia.mjs → a sincronia é a mesma que ele aprovou? Confere os
  tempos de todas as palavras dos 8 E o módulo SYNC do engine.html. É a regra 0
  das invioláveis com dentes. VERMELHO = alguém mexeu na sincronia sem ele.
- node checar-trocas.mjs → trocar de Kadish e de modo NO MEIO da reza, oito
  trocas seguidas sem recarregar a página. Nenhuma outra checagem trocava de nada
  com o app rodando, e foi por isso que "trocar o tipo de Kadish" ficou quebrado
  sem ninguém ver. GROSSO=0.25 roda com o relógio grosso do iOS.
  O conserto entrou na v19, **saiu na v20** (a v19 dessincronizou o aparelho dele
  e ele mandou voltar) e **voltou na v22**, agora escrito FORA do módulo SYNC:
  trocar de Kadish é trabalho dos BOTÕES, e quem reposiciona é o
  `SYNC.voltarAoInicio()`, que já existia. A `trava-sincronia.mjs` fica verde.
- node checar-plataformas.mjs → o app com o navegador ESTRAGADO DE PROPÓSITO, de
  cinco jeitos que aparelhos de verdade estragam: relógio grosso (250ms, iOS),
  busca lenta (400ms), busca desviada, retomada lenta, tela de 30fps. Cobra três
  coisas: a voz começa DENTRO da primeira palavra, não vaza para o verso
  seguinte, e a palavra acesa é a que está soando (medida pelo relógio real).
  **Não prova que o iPad dele está consertado** — rodei os cinco perfis contra o
  relato de 28/08 e nenhum o reproduziu. Ler o cabeçalho do arquivo antes de
  confiar num verde dele.
- node testar-sincronia.mjs → a página que mostra a voz (sincronia.html). A
  checagem que importa ali: a conta da página tem que dar o MESMO número de
  suspeitas que a medida do sinal. Se ela acusar demais, o Erez arrasta palavra
  que estava certa e o estrago vai para ancoras.json.
- Nunca dar por concluído sem os dois verdes. Verde ≠ pronto: é "os defeitos
  conhecidos não estão aí".
- As onze rodam sozinhas no GitHub Actions (.github/workflows/checagens.yml) a
  cada push na main e em todo pull request. Qualquer vermelho reprova o
  workflow. Isso não substitui rodar antes de commitar — só impede que um
  vermelho passe despercebido.

## Regras invioláveis

0. **A SINCRONIA SÓ MUDA COM AUTORIZAÇÃO DELE.** Em 30/08, depois de eu subir
   três mudanças de comportamento em dois dias e quebrar o que estava bom, ele
   disse: *"voltou ao normal, está perfeito. salve as sincronizações do áudio com
   o texto tanto no modo reza como treino e só altere com minha autorização"*.
   Promessa não vale — eu já quebrei isto sem perceber. Por isso existe a
   **trava-sincronia.mjs**, que guarda a impressão digital do que ele aprovou:
   os 1.630 números de tempo das 815 palavras dos 8, o módulo SYNC inteiro do
   engine.html (1.068 linhas), e onde o Modo Treino para. Ela fica VERMELHA se
   qualquer um deles mudar — provado com um centésimo de segundo numa palavra e
   com uma linha de código. Ela não impede mudança; impede mudança CALADA.
   Quando ele autorizar: `node trava-sincronia.mjs --regravar "o que ele
   autorizou"`, e o motivo fica no histórico do arquivo.

1. ancoras.json = reparos DE OUVIDO do Erez. Nunca sobrescrever, nunca realinhar
   sem eles. alinhar-global.py os respeita por construção.
2. cortes.json = pontos de corte dos áudios, conferidos de ouvido. Nunca
   recalcular automaticamente (o automático errou 2 de 8).
3. Nunca apagar, pular ou afrouxar uma checagem para "passar".
4. Antes de pedir ao Erez para reouvir: baixar o raw.githubusercontent do arquivo
   e conferir que o número mudou. Três rodadas já foram perdidas por pular isso.
5. Texto litúrgico: a autoridade é o siddur impresso e o rabino, nunca o modelo.
   Fontes por nussach em fontes/LIVROS.md.
6. Tudo que aparece na tela existe nas 8 línguas (pt, en, es, fr, it, de, ru, he).
   Texto novo nunca vai escrito direto no HTML: entra em tabela (I18N, SOBRE,
   DEDICATORIA, CONVITE em engine.html; TEXTOS em yahrzeit.js; T em aprender.html
   e em gerar-pdf.mjs), e testar-linguas.mjs confere.
7. Transliteração: o PORTUGUÊS é a original e serve de apoio às outras. Ficou
   anos sem se mexer por decisão do Erez; em 23/08 ele mudou de ideia e pediu
   para conferi-la também, e ela entrou na revisão em revisar.html. Continua
   valendo que só ele decide o que muda ali — o modelo nunca reescreve.
   As outras línguas vêm de fonte humana — os .docx dele, copiados
   verbatim para fontes/transliteracao-por-lingua.json — e entram por
   aplicar-transliteracoes.mjs, nunca escritas pelo modelo. Onde não há fonte
   (sefard inteiro, alemão, e um trecho do sefaradi), a palavra cai para o
   português. Ver TRANSLITERACAO-POR-LINGUA.md, inclusive a pergunta aberta do
   yisgadal x yitgadal, que é do rabino e do ouvido do Erez.

## O fluxo de correção de sincronia (o que funciona)

Desde 23/08 o passo 1 mudou. Ele disse: "queria um sistema mais fácil, pois
difícil saber o motivo das diferenças de sincronia". Agora existe o
**sincronia.html**, que DESENHA a voz do rabino com as palavras em cima. O
motivo de quase toda diferença é um destes três, e os três ficam visíveis:
a palavra caiu num silêncio; várias palavras foram espremidas num bloco de voz
só (ele disse coladas, e o corte entre elas foi calculado); ou a palavra está
perto de um começo de voz mas não em cima dele. Ele arrasta o risco para o
lugar, e a página monta o recado — ela não escreve em lugar nenhum.

O desenho vem pronto de sinal/*.json, escrito por gerar-envelope.py. Rodar de
novo quando um áudio mudar. O limiar de voz ali TEM que ser o mesmo do sinal.py:
na primeira versão não era, e a página acusou 48 suspeitas num Kadish onde a
medida via 6 — ele ia arrastar palavra que estava certa.

**Ao mexer em sync/ ou em sinal/, mudar a constante DADOS no sincronia.html.**
Ela vai no endereço pedido (?d=...) e aparece na tela. Sem isso o GitHub Pages
devolve o JSON de ontem e o Erez continua vendo defeito já consertado — o
Ctrl+Shift+R do navegador não fura aquele cache. Aconteceu com o raba do
chabad_derabanan: página nova, dados velhos, e ele reclamando com razão. Marca
nova também joga fora o que ele tinha arrastado, que foi decidido sobre outros
números.

Além dos três motivos acima, a página acusa três coisas que a MEDIDA não vê —
porque o medir-desvio.py olha o COMEÇO de cada palavra, e nestas o errado é o
fim: palavra **partida ao meio** (acaba no meio de um bloco de voz; ele ouve só
um pedaço), palavra **muda** (não há voz nenhuma dentro dela) e palavra
**engolindo** (dentro dela há silêncio grande e depois mais voz). O Erez achou
as três de ouvido antes de existir detector: "só dá para ouvir o último A do
tushbechata", "só dá para ouvir o 'ra' do raba", "o chirute para no chir'u".
Elas têm conta própria e NÃO entram em "para olhar", que continua sendo a mesma
da medida — a página nunca pode acusar mais que o sinal.

**Uma linha só, e o fio final do bloco (24/08, à noite).** A primeira tentativa
cortou a fita em faixas de 10s "só para caber no papel" — e ainda cortava: uma
palavra na emenda aparecia pela metade. Ele viu em minutos: *"algumas palavras
cortam no meio como purkane, só vejo o áudio de pur..."*. Agora é UM desenho do
começo ao fim, que rola de lado por dentro (a página não rola). Há checagem
disso no testar-sincronia.mjs, para não voltar atrás.

O mesmo recado apontou um defeito de dados, e grave: **encostar a palavra para
TRÁS punha o marcador no fio final da voz da vizinha.** O purkanêh do
chabad_yatom foi ouvido aos 11,20 (no silêncio); a voz dele abre aos 11,54, a
0,34s — um triz além do alcance de 0,30 que eu tinha posto. Sem alcance para a
frente, ele recuou para 11,08, os últimos 0,02s do bloco do veyatsmách. Tocar a
palavra dava o rabo do veyatsmách, silêncio, e só então o purkanêh. Eram 234
palavras assim nos 8. A voz de uma palavra vem SEMPRE depois do marcador que
caiu no silêncio — o rabino ainda não a disse. Então o alcance para a frente
passou a 0,45s e o de trás a 0,12s.

E a regra do "está na voz" deixou de ser um número fixo: no fio final do bloco a
voz já é da palavra de trás morrendo, mas muitos blocos deste rabino são mais
curtos que 0,10s (ele articula sílaba a sílaba), e um corte fixo condenaria o
bloco inteiro. Vale o menor entre 0,10s e METADE do bloco. A regra está escrita
igual em três lugares — checar-sincronia.mjs, sincronia.html (coladaNaDeTras) e
o realinhador.

O "verso errado" também ganhou limiar por palavra: o maior entre 0,35s e a
DURAÇÃO da palavra. Roçar a fronteira do verso não é trocar de linha; trocar de
palavra é o marcador andar mais do que a própria palavra dura. Não afrouxou: o
arquivo quebrado de 24/08 de manhã continua acusando 43, e o de agora dá zero.

**A fita contínua também na página (24/08).** Ela desenhava UM quadro por verso,
cada um com a sua janela e a sua escala. Duas consequências, e ele bateu nas
duas: uma palavra que SOA no verso de cima aparecia no quadro do verso de baixo,
e ali não havia como arrastá-la para trás — aquele instante nem existia naquela
janela; e dois versos seguidos não se encaixavam, então a fronteira entre eles
era invisível. Ele disse: "quero que a sincronia seja feita não por linha, mas
de forma contínua, assim não ocorrerão os erros relatados". Agora a tela é UMA
fita do Kadish inteiro, cortada em faixas de 10s só para caber no papel, na
mesma escala do começo ao fim. A fronteira de verso virou o que ela é: um risco
tracejado com o número. Qualquer palavra pode ir para qualquer lugar, inclusive
para dentro do verso vizinho. O "só o suspeito" deixou de esconder faixas
(esconder é o oposto de contínuo) e passou a mandar na LISTA do alto, que leva
até cada palavra. Os controles por verso (ouvir · empurrar · desfazer) saíram
de dentro do desenho e viraram uma lista no fim.

1. O Erez abre o sincronia.html, vê o motivo, ouve só aquela palavra e arrasta.
   (Ou, como antes, ouve no conferidor.html e reporta o segundo em texto.)
2. O arrasto encosta sozinho no começo de voz mais próximo quando está a menos
   de 0,06s. O dedo dele aponta; o sinal decide o número exato.
3. Registrar como âncora: **node aplicar-recado.mjs recados/<arquivo>.txt**
   (ensaio; --confirmar grava). Ele lê o recado que a página monta e faz, toda
   vez, a mesma conferência: o "estava" de cada linha tem que bater com o
   arquivo de agora — se não bater, ele estava vendo dados velhos e o recado
   inteiro é recusado; o nome da palavra tem que bater; e onde ele pôs é
   classificado (em cima da voz · dentro de um bloco, que é palavra colada ·
   no silêncio). No silêncio vale a regra de sempre: encosta no começo de voz
   até 0,12s e grava o número dele em inicio_que_ele_deu. Se já havia âncora
   naquela palavra, a nova ganha — a palavra mais recente dele é a que vale —
   e a velha vai para _substituidas com o motivo. Foi assim com o tushbechata
   do ashkenaz_yatom: em 21/08 ele ancorou em 50,56; em 24/08, vendo a fita,
   pôs em 51,46, e o sinal está do lado do novo (50,56~50,64 dura 0,08s, é a
   respiração que ele mesmo desconfiava). O recado fica commitado em recados/.
4. Rodar: python3 aplicar-ancoras.py --confirmar
   (alinhar-global.py é citado aqui desde o começo mas NUNCA foi commitado —
   vivia fora do repositório. aplicar-ancoras.py não é ele: em vez de
   realinhar o arquivo inteiro, só põe cada âncora no lugar e encosta nela a
   fronteira vizinha. Prova, antes de gravar, que nenhum texto mudou, que os
   tempos continuam subindo e que toda âncora ficou valendo; qualquer falha e
   ele não grava nada. Rodá-lo sobre as 5 âncoras antigas não muda um byte —
   é a prova de que ele é fiel ao que o alinhador tinha feito.)
5. node checar.mjs → verde. Commit + push. Verificar no raw. Só então avisar o Erez.

## Como o alinhamento funciona

alinhar-global.py detecta os blocos de voz do arquivo INTEIRO (o rabino articula
quase palavra por palavra) e distribui as palavras por programação dinâmica com
peso = sílabas (contadas pelo nikud). Testa duas granulações de bloco e fica com
a de ritmo mais plausível. Âncoras são restrições rígidas. Fronteiras de verso
derivam das palavras.

## O erro que durou dias, e o conserto (24/08)

O Erez reclamou seis vezes de palavra no verso errado — tushbechata, raba,
chir'utêh, meshichêh, veyitpaar, veyishtabach, yitbarach — e TODAS as contas
diziam 100%. Ele estava certo as seis vezes.

**Ritmo não distingue o alinhamento certo do deslocado uma palavra.** Um arquivo
inteiro escorregado passa em tudo: cada palavra continua caindo num começo de
voz, continua tendo voz dentro, continua com duração plausível. Nota máxima num
arquivo errado do começo ao fim.

O que faltava era uma testemunha do CONTEÚDO: quem diz QUAL palavra soa em cada
segundo. Isso é a transcrição crua do Whisper, agora commitada em whisper/*.json
pelo workflow da revisão auditiva. Ela não é medida — o número exato continua
vindo do sinal —, mas é a única coisa que sabe o nome da palavra.

O mecanismo do erro tinha um nome: **palavra colada**. O rabino diz "Yehê shemê"
num fôlego só e o sinal vê UM bloco. Obrigando cada palavra a começar num começo
de bloco, o shemê era empurrado para o bloco seguinte e tudo depois dele
escorregava uma palavra. Agora: quando há bloco próprio, o sinal dá o número;
quando não há, vale o instante ouvido. Cada um diz o que sabe.

Duas armadilhas apareceram no conserto, e as duas estão escritas no código:

1. **Palpite não empurra testemunha.** O Whisper partiu "almayá" em duas e não
   a reconheceu. Órfã, ela tomou o começo de voz do "Yitbarêch" — que ele TINHA
   ouvido — e o empurrou 0,6s para a frente, ficando ela mesma com 0,10s de
   duração. Órfã agora só ocupa o buraco de tempo entre duas ouvidas. E nenhuma
   palavra pode acabar com menos de 0,20s: se acabar, é atropelo e não grava.
2. **As contas de ritmo estavam perguntando a coisa errada.** Enquanto o
   alinhador empurrava tudo para começos de bloco, elas davam zero — e era esse
   empurrão o defeito. Corrigido ele, "fora da voz" acusou 71 num Kadish que
   acabara de ficar certo. Não se afrouxou nada: a pergunta mudou. Começar
   DENTRO da voz, colada na de trás, é o certo; começar no SILÊNCIO é que é
   defeito. "partida" passou a olhar o fim do VERSO (é o verso que ele toca no
   app, e as queixas dele sempre foram de verso). "muda" passou a perguntar se
   há algum pedaço de voz dentro da palavra, em vez de se o MEIO de um bloco cai
   dentro dela. As três regras estão escritas igual em três lugares —
   checar-sincronia.mjs, sincronia.html e testar-sincronia.mjs. Se saírem de
   sincronia, a página volta a mentir para ele.

O resultado: concordância com o que o Whisper ouviu passou de 38–92% para
100% (ou 1 palavra a menos) nos 8, e "verso errado" foi de 83 para 0.

**O chabad_yatom também foi realinhado**, mesmo ele tendo dito que estava certo.
As 21 âncoras dele ficaram no lugar exato — o script prova isso antes de gravar —
e as 2 palavras que discordavam do ouvido entraram na linha. Se ele quiser
desfazer, é `git revert` do commit e nada mais se perde.

## A fita contínua (24/08) — como o destaque anda no app

O áudio sempre foi UM arquivo, tocado do começo ao fim. O que era por verso era
a BUSCA do destaque, no engine.html, e ela tinha duas etapas: primeiro "que
verso o relógio está pisando?", depois "que palavra dentro dele?".

Isso fazia da fronteira do verso uma autoridade separada, que podia discordar
das palavras. Discordando 0,2s, o destaque passava esse tempo aceso na palavra
do verso vizinho — a queixa do Erez em pessoa. E quando a segunda etapa não
achava palavra nenhuma, ela desistia e o destaque CONGELAVA até o verso seguinte.

Ele pediu: "que a sincronia seja contínua". Agora há UMA fita com todas as
palavras em fila e uma busca só — qual palavra soa neste segundo. **O verso
deixou de mandar e passou a ser consequência: é o verso daquela palavra.**
Palavra e linha não podem mais discordar, porque não há mais duas contas.

Isso vale porque as palavras se encostam do começo ao fim (o fim de cada uma é
o começo da seguinte — o realinhador garante, e há prova disso rodando junto
com as checagens). Se algum dia deixarem de se encostar, a fita continua
funcionando: num buraco ela mantém acesa a última palavra, em vez de congelar.

O Modo Treino e a repetição continuam por verso — o que muda é de onde vem o
número do verso.

## Revisão cega do glossário por ChatGPT

revisar-glossario-gpt.mjs + .github/workflows/revisao-glossario.yml. É uma
segunda opinião automática sobre o glossário, para o rabino não ser o único par
de olhos. Regras, todas invioláveis:

1. Revisa APENAS o glossário (42 entradas × 8 línguas). Nunca sincronia, nunca
   áudio, nunca código.
2. Às cegas: cada chamada manda só o hebraico, a transliteração e o texto de UMA
   língua. O revisor não sabe quem escreveu (o campo `origem` nunca é enviado) e
   não vê as outras línguas. Auditar com:
   node revisar-glossario-gpt.mjs --exemplo de   (mostra o prompt exato)
3. Rubrica fixa por entrada e língua: erro de sentido, palavra errada, gramática
   da língua-alvo. Resposta: "ok" ou o problema com citação literal. A citação
   vale se vier do texto traduzido OU da palavra hebraica de origem (apontar pelo
   hebraico é jeito legítimo de dizer qual glosa está errada, e o relatório marca
   quando foi assim). Só é descartada quando não existe em nenhum dos dois.
   Nunca afrouxar mais que isso: se o revisor estiver citando errado, o conserto
   é no prompt, não no guarda.
4. Proibido cota de defeitos. O prompt manda dizer que está correto quando
   estiver correto. Nunca reescrever o prompt para "achar mais coisa".
5. Saída: RELATORIO-REVISAO-GPT.md, commitado, escrito para humano ler.
6. O ChatGPT nunca altera arquivo nenhum. O script só escreve o relatório.
   Mudança de texto é decisão humana; a autoridade final é o rabino (regra 5 das
   invioláveis continua valendo).
7. Modelo barato (OPENAI_MODEL, padrão gpt-4o-mini), uma rodada por mudança do
   glossario.json, nunca em loop. O commit do relatório não mexe no
   glossario.json, então não se re-dispara.

Apontamento do ChatGPT não é defeito comprovado: é pergunta para levar ao
rabino. O workflow passa mesmo com apontamentos — de propósito.

Testar sem gastar API: node revisar-glossario-gpt.mjs --ensaio

## Revisão auditiva do áudio por Whisper

revisar-audio-whisper.mjs + .github/workflows/revisao-audio.yml. Roda quando
sync/*.json ou os áudios de tefila-audio/ mudam. Regras, todas invioláveis:

1. Transcreve os 8 áudios pela API de transcrição da OpenAI, língua hebraico,
   com timestamp por palavra (WHISPER_MODEL, padrão whisper-1 — é o que devolve
   tempo por palavra).
2. Compara com os nossos sync/*.json em dois eixos: palavra ouvida que não está
   no texto / palavra do texto que não foi ouvida; e início de palavra divergindo
   mais de LIMIAR_SEGUNDOS (padrão 0,6s).
3. Saída: RELATORIO-AUDIO-WHISPER.md, commitado, agrupado por nussach e verso,
   em português simples. Cruza com OUVIR-PRIMEIRO.md e destaca onde os dois
   métodos concordam — é por aí que se começa a ouvir.
4. NUNCA altera sync/*.json, ancoras.json nem cortes.json. O workflow confere
   isso num passo próprio e reprova se algum desses arquivos foi tocado.
5. Uma rodada por mudança, nunca em loop. O commit do relatório não toca em
   sync/ nem em tefila-audio/, então não se re-dispara.

O Whisper erra em aramaico litúrgico: confunde palavra curta com respiração e
junta palavras. Apontamento dele é "vale a pena ouvir este trecho", nunca "está
errado". Continua valendo a regra 1 das invioláveis: o reparo vira âncora só
depois que o Erez ouviu e deu o segundo.

Testar sem gastar API: node revisar-audio-whisper.mjs --ensaio
(a transcrição é simulada a partir dos nossos próprios JSONs, com defeitos
plantados, para conferir alinhamento e relatório.)

## Ferramentas de medição e de produção

Requerem: pip install numpy soundfile (o áudio é lido direto do .ogg, sem ffmpeg).
Para as que imprimem, também playwright + Chromium.

- sinal.py — módulo. Envelope de energia e inícios de bloco de voz. Só lê áudio.
- medir-desvio.py — a sincronia contra O SINAL, por nussach. É a medida que vale.
  O Whisper NÃO é medida: quando ele discorda do sinal, quem erra é ele.
- gerar-ouvir-v2.py — escreve OUVIR-PRIMEIRO-v2.md, a lista curta de escuta: só
  os versos onde a lista de 20/08, o sinal medido agora e o Whisper concordam.
- gerar-status.py — escreve STATUS.md e metricas-sinal.json. Determinístico de
  propósito (usa a data do último commit, nunca a hora atual), senão o CI entra
  em laço. Rodado sozinho por .github/workflows/status.yml a cada push na main.
- testar-app.mjs — abre o app num Chromium e confere as 8 combinações servindo
  DE SUBDIRETÓRIO, como o GitHub Pages faz. É ali que caminho relativo quebra.
  Sem os navegadores do Playwright baixados: CHROMIUM=/caminho/do/chrome.
- testar-linguas.mjs — abre o app nas 8 línguas e confere que não sobrou
  português na tela, no cartão de yahrzeit nem no arquivo de calendário.
- testar-treino.mjs — o Modo Treino pausa no fim de cada verso, o ▶ retoma de
  onde parou, e a repetição toca o verso o número de vezes pedido. Já quebrou
  duas vezes; existe para não quebrar uma terceira.
- versao.json + a constante VERSAO no engine.html → a pagina se desatualiza
  sozinha. O iPad do Erez ficou preso na copia de ontem: no computador a versao
  nova aparecia, nele nao, e tudo o que eu consertava simplesmente nao chegava —
  ele testava, via o defeito de sempre e dizia "nada mudou". O versao.json e
  buscado sem cache nenhum; se discordar da constante gravada dentro do
  engine.html, a pagina se recarrega num endereco novo, que o cache e obrigado a
  buscar. **TROCAR OS DOIS JUNTOS a cada mudanca que ele va testar**, e o numero
  aparece NO ALTO DA TELA, sem abrir nada, para ele conferir de olho (esteve so
  dentro dos Ajustes e ele nao o achou duas vezes; escondido nao servia). O que
  a barra mostra sai da constante — nunca escrever um numero a mao no HTML, que
  e o jeito de a tela mentir no dia em que alguem esquecer de troca-lo.

  **O versao.json carrega DUAS marcas, e cada uma serve a uma pagina:**
  `versao` e a do app (engine.html, constante VERSAO); `marca` e a dos DADOS de
  sincronia (sincronia.html, constante DADOS, muda quando sync/ ou sinal/ mudam).
  Em 26/08 eu reescrevi o arquivo so com a primeira e apaguei a segunda — o aviso
  de "ha versao nova" do sincronia.html ficou morto por dois commits, calado, e
  so o testar-sincronia.mjs pegou. Nunca reescrever esse arquivo inteiro sem
  olhar o que ja esta la. O testar-treino.mjs agora confere as duas.

- checar-treino-fita.mjs → o Modo Treino medido NA FITA, tocando o audio de
  verdade. Os outros testes olham o app por dentro; este grava a posicao do audio
  quadro a quadro e pergunta o que o OUVIDO pega: vazou som depois do fim do
  passo? ficou pedaco da fita sem tocar? a parada caiu numa fronteira? E confere
  que entrar no Modo Treino volta para a primeira palavra.

  **O relogio do audio nao serve para saber quando o passo acaba.** No iOS o
  currentTime salta de ~250 em 250 ms, mesmo lendo 60 vezes por segundo: medido,
  o verso 1 do chabad_derabanan acaba em 4,380 e o audio soava ate 4,512 — 132 ms
  de "bealma" escapando, o "be" que o Erez ouvia. Nenhuma melhora na BUSCA
  conserta isso; o atraso nao esta na volta, esta em ficar sabendo. Por isso o
  fim do passo e AGENDADO por relogio de parede a partir de uma posicao conhecida,
  e o relogio do audio so serve de piso (ele nunca adianta) e de ancora nos
  instantes em que VIRA — que e quando ele nao mente.

- testar-treino-palavra.mjs → o Modo Treino PALAVRA A PALAVRA. Desde 26/08 esse
  modo NAO tem botao na tela — o Erez pediu "so por verso por enquanto" — e o
  teste chega nele por **?treino=palavra** no endereco. O caminho fica inteiro e
  testado para poder voltar num toque. Precisa do servidor-teste.mjs.

  **Os passos do treino saem da FITA, nunca de v.start/v.end.** E a mesma licao
  de "A FITA CONTINUA" aplicada ao treino: o verso nao tem numero proprio, ele e
  a soma das suas palavras. Enquanto a fronteira do verso era um numero separado,
  ela podia discordar das palavras, e discordar 0,2s ja bastava para a pausa vir
  no lugar errado. Agora nao ha duas contas: ha uma fita, e o verso e um pedaco
  dela. Os numeros sao os mesmos de antes — ha prova disso rodando, 0 ms de
  diferenca nos 8 —, o que mudou e de ONDE eles vem, e as correcoes de ouvido do
  Erez estao nas palavras.
- medir-sopros.py → escreve sopros.json: as fronteiras entre palavras onde ha
  menos de 80 ms de silencio no audio (12% delas) — as que o aramaico diz num
  sopro so, "di vra", "min kodam", "kol Yisrael".
  **E DIAGNOSTICO, nao autoridade. O app nao le esse arquivo.** Chegou a ler:
  o Modo Treino por palavra emendava esses pares num passo so. Foi retirado
  porque descartava 102 fronteiras que o Erez tinha conferido uma a uma, e a
  regra 1 das invioláveis diz que medicao nao passa por cima do ouvido dele —
  ele disse, com razao: "todas essas coisas ja foram acertadas por mim".
  Serve para PROCURAR: se ele reclamar de um corte que soou quebrado, e aqui
  que se olha primeiro. Se um dia alguma emenda tiver que valer, ela entra
  escolhida por ele, nunca calculada.
  So le audio e sync/; escreve so sopros.json.
- servidor-teste.mjs — servidor estático para os testes, COM suporte a Range.
  Tem que ser ele, não o `python3 -m http.server`: aquele não responde Range, e
  sem Range o navegador não consegue mover o áudio — todo seek cai no zero. O
  testar-treino.mjs chegou a dar verde medindo essa ficção. Ele agora confere o
  servidor na primeira linha e reprova se não servir.
- testar-telas.mjs — 7 tamanhos (iPhone, iPad, computador), em pé e deitado.
  Reprova se algum texto do cabeçalho ficar abaixo de 12px, se um botão ficar
  com menos de 30px de altura, se a página rolar de lado, ou se sobrar menos de
  60% da altura para o Kadish.
- gerar-pdf.mjs — os 8 folhetos imprimíveis, em folhetos/. Sempre com marca
  d'água RASCUNHO — AGUARDANDO REVISÃO RABÍNICA, na língua do folheto. Não tire
  enquanto o rabino não tiver revisado. node gerar-pdf.mjs de → folhetos em
  alemão, com sufixo _de no nome. Os commitados são os de português, que são os
  que vão ao rabino.
- gerar-escolha-rabino.mjs — ESCOLHA-RABINO.pdf/.html e escolha-rabino-itens.json.
- gerar-panfleto.mjs — os 8 panfletos em PDF, em panfleto/kadish-<lingua>.pdf.
  O panfleto (panfleto.html) e a folha A4 do display da sinagoga; ele imprime
  direto do navegador, e estes PDFs existem para o Erez baixar do iPad.
  **Prova antes de gravar, e a prova que importa e a primeira: o QR e LIDO DE
  DENTRO DO PDF**, renderizado a 200 dpi como uma impressora caseira faria, e
  tem de devolver exatamente o endereco do app. Um QR so se descobre quebrado
  com a folha ja pendurada na parede — e ali ninguem avisa, as pessoas so nao
  entram. Confere tambem uma pagina so, os 5 itens da lista e que o endereco
  escrito nao voltou (ele mandou tirar em 10/09). Qualquer falha e ele NAO
  grava nada: escreve em provisorios e so renomeia no fim.
  Provado que sabe reprovar: trocando o qr/kadish.svg por um codigo de outro
  endereco, ele acusa "o QR do PDF le ... e nao o endereco do app" e nao grava.
  Requer, alem do Playwright: pip install pypdfium2 zxing-cpp pillow.
- aplicar-ancoras.py — põe em sync/*.json as âncoras de ancoras.json e prova que
  nada mais mudou. Substitui o alinhar-global.py, que nunca foi commitado.
- realinhar-por-conteudo.mjs — o realinhador que casa NOSSA palavra com A
  PALAVRA OUVIDA (whisper/*.json). É o único que sabe o nome da palavra. Prova,
  antes de gravar: texto intacto byte a byte, tempos subindo, nenhuma palavra
  espremida, âncoras valendo, bordas da fala certas, e concordância com o
  ouvido que não piora. Ensaio por padrão; --confirmar grava.
    node realinhar-por-conteudo.mjs chabad_derabanan            → ensaio
    node realinhar-por-conteudo.mjs chabad_derabanan --confirmar → grava
- realinhar.mjs — o antecessor, por ritmo. Fica como registro: ele zerou as
  contas e continuou errado. Leia o cabeçalho antes de confiar.
- casar-ouvidas.mjs — módulo. Casa a nossa lista de palavras com a lista ouvida
  (Needleman-Wunsch por semelhança do hebraico). O realinhador e o
  checar-sincronia.mjs usam este mesmo, de propósito: senão medem coisas
  diferentes e uma diz que a outra está errada.
- extrair-whisper.mjs — tira do RELATORIO-AUDIO-WHISPER.md os tempos citados.
  Só serve de reserva: a transcrição crua em whisper/*.json tem todas as
  palavras, e é ela que vale.
- aplicar-transliteracoes.mjs — põe a transliteração por língua vinda de
  fontes/transliteracao-por-lingua.json. Casa palavra a palavra (o documento
  divide os versos diferente de nós) e só grava se nenhum tempo, hebraico ou
  glosa tiver mudado.

Todas só leem dados. Nenhuma escreve em sync/, ancoras.json, cortes.json ou
glossario.json.

## O caminho da decisão do rabino

1. gerar-escolha-rabino.mjs monta o ESCOLHA-RABINO.pdf a partir do glossário e do
   RELATORIO-REVISAO-GPT.md: só as entradas contestadas, uma por bloco, com as
   duas versões como Opção A e Opção B em ordem embaralhada e sem dizer a origem.
   Só forma par quando o revisor escreveu mesmo uma alternativa comparável —
   nunca inventar uma Opção B para completar simetria.
2. O rabino marca no papel.
3. O Erez digita as escolhas num JSON: {"12":"A","13":"B","37":"texto dele"}.
   O número é o impresso no documento.
4. node aplicar-escolhas.mjs escolhas.json          → ensaio, só mostra
   node aplicar-escolhas.mjs escolhas.json --confirmar → aplica

Dois scripts escrevem no glossario.json, e só com --confirmar: este e o
aplicar-revisao.mjs. Eram um só até 23/08; o segundo entrou quando o Erez
mandou o resultado da revisão do português. Não dava para escrever só em
sync/: o aplicar-glossario.mjs reescreve o texto do verso a partir do
glossário, e a correção dele seria desfeita na rodada seguinte, sem aviso.
A intenção da regra continua de pé — nenhum MODELO escreve texto litúrgico;
os dois scripts só copiam o que um humano decidiu.

aplicar-escolhas.mjs Ele aplica, roda aplicar-glossario.mjs, propaga as glosas para
sync/*.json, PROVA que nenhum tempo, nenhum hebraico e nenhuma âncora mudou, e
roda as duas checagens. Qualquer coisa vermelha e ele desfaz tudo. Não faz push:
mudança de texto litúrgico passa por olho humano antes da main.

## A revisão das línguas pelo Erez

revisar.html. É onde ele confere as línguas que sabe.

A unidade de revisão é o CONTEÚDO, não a posição: a chave de um item é a
palavra hebraica (sem nikud) + a língua + o texto atual. Por isso o mesmo item
aparece uma vez só, mesmo estando nos 8 kadishim — e o que ele marcar vale para
todos. "Amen" está 36 vezes nos arquivos e aparece 2 vezes na tela (uma para a
transliteração, uma para a tradução da palavra).

Isso encolhe o trabalho: 6.520 palavras nos 8 arquivos viram **270 itens por
língua** (272 em português, 155 em alemão e hebraico, que não têm
transliteração ali).

O português também está na lista: o Erez é a autoridade nele e as traduções
portuguesas ainda são rascunho. Desde 23/08 a transliteração portuguesa entra
junto, a pedido dele — antes ficava de fora. Ali não existe "falta fonte": a
transliteração portuguesa é a original, toda palavra já tem a sua.

Três coisas são revisáveis: a tradução do verso, a tradução da palavra e a
transliteração.

A glosa de uma palavra NÃO é uma-para-uma com a frase (regra dele, 23/08): ela
pode cobrir duas ou mais palavras. "uvizmán" fica "e em" e "kariv" fica
"breve", que juntas dão "e em breve". Nunca criar checagem que cobre 1:1 ali —
eu tentei uma como pista e ela acusou 45 falsos.

### Uma língua por pessoa, e a tela na língua dela (23/09)

Ele: *"gostaria de criar um conferidor do texto da transliteração e tradução do
kadish nas outras línguas (menos hebraico)… cada língua em separado, serão
pessoas diferentes checando"*.

**O modelo é o mesmo `revisar.html` que ele usou no português** — não há página
nova. O que mudou:

- **`?lang=xx` no endereço MANDA e TRAVA.** Cada revisor recebe um link só, e o
  menu das línguas some — por CLASSE, nunca pelo atributo `hidden` (a lição da
  v59). Quem revisa francês não tem como cair no russo por engano e mandar um
  recado com o rótulo trocado. **Sem `?lang=` a página continua como sempre
  foi**, com o menu: é assim que o Erez a usa, e há checagem cobrando isso.
- **A tela vem na língua de quem revisa**, nas 6 (en, es, fr, it, de, ru) —
  34 chaves de interface por língua. Perguntei antes de escrever, porque isso
  muda o tamanho do trabalho, e ele respondeu que as pessoas **não leem
  português**: uma tela em português seria uma tela que elas não usam.
- **Duas linhas de referência, `pt` e `en`.** Quem revisa italiano precisa saber
  o que o hebraico quer dizer para julgar, e a referência portuguesa não lhe
  serve se ela não lê português. Então aparecem as duas que o projeto tem: o
  português, que é o original aprovado por ele (regra 7), e o inglês, que é a
  ponte mais provável. **Em português a tela dele não mudou** — continua sem
  linha de referência nenhuma.

**O MIOLO DO RECADO CONTINUA EM PORTUGUÊS, e isso não é desleixo.** O recado é
lido por máquina: o `aplicar-revisao.mjs` e o `testar-portugues.mjs` casam pelos
rótulos `tradução do verso — … está: … deveria ser:`. Traduzir o miolo obrigaria
a escrever **seis analisadores**, cada um capaz de quebrar calado. A divisão é:
o que a PESSOA lê vai na língua dela; o que a MÁQUINA lê tem um formato só.

O recado ganhou uma primeira linha, `#kadish-revisao lang=xx`, que é por onde o
aplicador sabe de que língua ele é. Os recados antigos não a têm, e o nome em
português do cabeçalho continua valendo de reserva — apagar essa leitura
quebraria os `revisoes/pt-*.txt` já commitados.

### O bloqueio que ninguém tinha visto

```
aplicar-revisao.mjs, linha 57 (antes de 23/09):
  if (lingua !== 'português') { console.error('so sabe portugues por enquanto') }
```

**A volta não existia para as outras línguas.** A página já sabia montar um
recado em espanhol desde 23/08, e o que voltasse não teria como entrar em
arquivo nenhum — ia parar numa mensagem de erro. Agora ele escreve em
`translations[lg]`, `glosas[lg]` e `transliteracoes[lg]`, e a prova de que
**nenhuma outra língua mudou** deixou de ser `lg === 'pt'` fixo e passou a ser a
língua DO RECADO: sem isso, um recado espanhol passaria por cima do francês sem
nada acusar. Provado aplicando um recado espanhol de verdade: mudaram **2 linhas
por arquivo, todas em `"es"`**, e mais nada.

O tamanho do trabalho de cada pessoa, medido:

| língua | trad. do verso | trad. da palavra | transliteração | sem fonte | total |
|---|---|---|---|---|---|
| inglês | 42 | 125 | 97 | 20 | **284** |
| espanhol | 42 | 134 | 97 | 20 | **293** |
| francês | 42 | 134 | 97 | 20 | **293** |
| italiano | 42 | 138 | 97 | 20 | **297** |
| russo | 42 | 126 | 97 | 20 | **285** |
| alemão | 42 | 128 | **0** | 0 | **170** |

O alemão é menor porque ele mandou tirar a transliteração dele em 21/08 — não há
documento alemão. O aplicador agora **recusa** um recado alemão que traga
transliteração dentro: só pode ser engano.

### Duas coisas achadas pela prova, e as duas são reais

1. **Oito discordâncias que já estavam nos dados.** Em cada um dos 8 arquivos, um
   verso tem `translation_pt` = *"abençoado louvado glorificado"* e
   `translations.pt` = *"Seja abençoado, louvado e glorificado"*. **Duas contas
   para a mesma frase.** O app mostra a primeira; a segunda ninguém lê, mas o
   `aplicar-glossario.mjs` pode trazê-la de volta um dia. Não foram consertadas
   aqui — **texto português é decisão dele, nunca do script** —, e o aplicador
   passou a gritá-las no fim, com arquivo e verso. Antes ninguém as via: a prova
   só rodava quando havia o que aplicar.
2. **A minha própria checagem passaria por uma tela quebrada.** Eu perguntava se
   a nota em francês era DIFERENTE da portuguesa — e a nota traz o número de
   itens (293 contra 297), então as duas nunca são iguais, *nem quando o francês
   cai inteiro no português*. Foi o `--provar` que mostrou. A pergunta certa não
   é "são diferentes?" e sim **"sobrou uma frase que só existe em português?"**,
   numa frase sem número dentro. É a família de sempre — *medir a coisa certa é
   escolher a pergunta certa*.

O que ele manda de volta entra por **aplicar-revisao.mjs**:
  node aplicar-revisao.mjs revisoes/pt-2026-08-23.txt              → ensaio
  node aplicar-revisao.mjs revisoes/pt-2026-08-23.txt --confirmar  → aplica
Casa por conteúdo (mesma chave da página), escreve em sync/*.json E no
glossário, e PROVA antes de gravar que nenhum tempo, nenhum hebraico, nenhuma
âncora e nenhuma das outras 7 línguas mudou. O recado fica commitado em
revisoes/ como registro. O que ele precisa decidir antes de entrar fica em
revisoes/<arquivo>-adiados.json, com o motivo escrito.

Os recados se chamam pt-<data>-a.txt, -b, -c… A LETRA IMPORTA: um recado pode
desdizer o anterior (o "emenaa → emenada → emanada" levou três rodadas), e o
testar-portugues.mjs lê os arquivos em ordem alfabética para saber qual é a
última palavra dele. Um recado salvo sem letra vai parar no fim do sort e a
conta sai errada.

O app aceita ?lang=pt no endereço, e isso manda mais que a língua guardada no
aparelho. Existe só para poder testar: sem isso, um link não garante a língua.
Quem reza nunca vê — a língua continua vindo do aparelho.

As 20 palavras sem fonte (vesava, vishua…) ENTRAM na conta, por decisão do Erez
(21/08): ele mesmo é a fonte humana que faltava. Ali os botões são outros —
"Escrever" ou "Deixar em português" — e o recado separa o que ele escreveu do
que ele corrigiu, para a origem ficar registrada. Alemão e hebraico não têm
linha de transliteração no app e por isso não pedem nada disso; sem essa regra,
o alemão pedia as 113 palavras a mão.

"Só o que falta" (ligado por padrão) esconde o que já está resolvido — o que
ficou certo, e a palavra que ele decidiu deixar em português. O que espera
texto continua na tela; escondê-lo tirava a caixa no mesmo toque que a abria.

Tudo fica no aparelho (localStorage), por língua. No fim, o botão monta um
recado em português para ele copiar e mandar.

A página SÓ LÊ os sync/*.json. Não escreve em lugar nenhum — mudança de texto
continua passando por decisão humana, e o glossário só muda por
aplicar-escolhas.mjs.

### O rabino altera direto, e a transliteração é por nussach (27/10)

Ele: *"quero que ele possa alterar"* — e, sobre o alcance: a **tradução**
corrigida vale nos 8 kadishim (já era assim: a chave é hebraico + texto), mas a
**transliteração** vale só no Yatom e no DeRabanan **do mesmo nussach**. A
pronúncia muda de nussach para nussach (yisgadal x yitgadal); a tradução não.

- **A chave da transliteração ganhou o nussach** (`tl|ashkenaz|<heb>|fr|<texto>`),
  fora do português — o pt é a original e o Erez já a revisou nos 8 de uma vez.
  O rótulo na tela diz o nussach, e o recado também:
  `transliteração · ashkenaz — <heb>`. Sem o ` · nussach` (os recados pt e os
  antigos), o aplicador continua aplicando nos 8. Marcas antigas no aparelho
  migram sozinhas para a chave nova.
- **Custo, medido:** o rabino tem mais itens — o espanhol foi de 293 para 533,
  e as palavras sem fonte em inglês de 20 para 24. É o preço de não deixar o
  Ashkenaz mudar o Sefaradi sem ninguém saber; o Erez escolheu sabendo.
- **O envio:** `&k=<chave>` no link + `ENDERECO_REVISAO` preenchido → o botão do
  fim vira «Enviar». `revisao-cloudflare/worker.js` confere a chave DAQUELA
  língua e grava `revisoes/<lg>-<dia>-<hora>.txt`; o workflow
  `revisao-aplicar.yml` roda `aplicar-revisao.mjs --confirmar` + trava-sincronia
  + checar + checar-ritos e só então empurra. Prova falhou = nada empurrado.
  O português NUNCA vai por aí (regra das letras dos recados pt).
- **O aplicador aprendeu duas coisas que o envio automático exigiu:** aplica as
  transliterações ESCRITAS (onde não havia fonte — antes ficavam só no recado,
  nunca chegavam ao app), e deixa DE FORA o "(não escrevi, mas está errado)",
  que sem isso iria parar no app como texto.
- **As chaves dos rabinos não estão no repositório**: ficam em
  `revisao-cloudflare/CHAVES-E-LINKS.local.txt` (ignorado pelo git) e no segredo
  `CHAVES` do Worker. Passo a passo: `revisao-cloudflare/COMO-LIGAR.md`.
- Testes: `testar-aplicar-revisao.mjs` (tradução nos 8, transliteração só no
  nussach, numa cópia dos dados), `testar-revisao-worker.mjs` (só grava com a
  chave certa) e a parte "envio direto" do `testar-revisar.mjs`.
- **O português também (29/10)**: *"criar um corretor para a versão em
  português também"*. Mesmo `revisar.html`, link `?lang=pt&k=<chave>`, chave
  própria no `CHAVES`. A transliteração portuguesa continua valendo nos 8 (não
  por nussach): o glossário guarda UMA transliteração pt por verso, e o
  aplicar-glossario.mjs desfaria uma diferença por nussach. A porta do Erez
  (sem `?lang=`) continua sem envio. Os recados automáticos se chamam
  `pt-<dia>-<hhmmss>.txt`; os dele, `pt-<dia>-a.txt` — no mesmo dia os com hora
  vêm antes, e o dele vale por último no testar-portugues.mjs. O workflow só
  aplica os com hora. O testar-portugues.mjs ignora o "(não escrevi…)", como o
  aplicador.
- **No Windows, `trava-sincronia.mjs` fica vermelho à toa** se o git converter
  o engine.html para CRLF (`core.autocrlf=true`): a impressão digital do módulo
  SYNC muda pelas quebras de linha. Com LF, como no GitHub, ela bate.

## O contador de Kadishim

contador.js + contador.html. A conta de cada aparelho já funciona: fica no
localStorage, não sai do aparelho, não identifica ninguém, e um Kadish só conta
quando o áudio passa de 90% do último verso. Não aparece nada na tela de quem
reza — quem vê é o Erez, em contador.html.

O total geral (por país, por língua) precisa de serviço fora do GitHub Pages.
O Erez decidiu por Cloudflare (21/08). Está tudo pronto em contador-cloudflare/:
worker.js (o programinha), schema.sql (a tabela) e COMO-LIGAR.md (passo a passo
pelo navegador, do iPad). Falta ele criar a conta e passar o endereço.

O envio continua DESLIGADO: enquanto ENDERECO_GERAL em contador.js for string
vazia, nada sai do aparelho. Ligar é só pôr o endereço ali.

node testar-contador.mjs → roda o worker sobre o SQLite do próprio Node, com um
adaptador que imita o D1. Prova soma atômica, recusa de lixo, e que o banco não
guarda IP nem hora. Também confere que o SQL do COMO-LIGAR.md é o mesmo do
schema.sql — se saírem de sincronia, o Erez monta a tabela errada e nada
funciona, sem mensagem de erro. Não gasta nada; roda em segundos.

### E ele CONTAVA DEMAIS depois de trocar de Kadish (15/09, v63)

Ele perguntou *"o contador está funcionando"*, e a resposta honesta exigiu
medir. A conta por aparelho estava ligada e contando — **mas errado**.

O `Contador.vigiar` é chamado outra vez a cada `montar()` do `engine.html`, ou
seja, **a cada troca de Kadish** — e ele só ACRESCENTAVA escutas, nunca tirava
as de antes. Medido no navegador: três trocas e UMA reza davam **`total: 3`**.
Quem abrisse os oito antes de rezar contaria oito.

**Ninguém via, e não havia como ver.** Nada disso aparece na tela de quem reza;
o `testar-contador.mjs` prova o worker do Cloudflare sem navegador nenhum e
nunca viu esta metade; e o número errado só existiria no aparelho de quem usou.
É o formato do `temState` e do `canPlayType` — um caminho que nenhuma checagem
visitava — com um agravante: **aqui o defeito não quebra nada, só MENTE.** É a
mesma família do contador de almas que ele mandou tirar em 10/09, e pelo mesmo
motivo: *um app que serve enlutados não pode dizer um número que não mediu.*

O conserto é guardar a escuta no próprio elemento de áudio (`_contadorOlhar`) e
tirar a anterior antes de pôr a nova — uma conta só. O elemento sobrevive à
troca de `src`, que é justamente quando o defeito acontecia. Medido depois: 3 →
**1**, e no nussach certo.

**A checagem entrou no `checar-trocas.mjs`**, e não no `testar-contador.mjs`,
porque o cenário é ESTE: o defeito só aparece depois de trocar de Kadish com o
app rodando, que é o que aquele arquivo já faz. **Provado que sabe reprovar** —
tirando o conserto de propósito, ela acusa `total=4`.

**Uma dívida achada no caminho, e não consertada:** o `hebraico.js`, o
`yahrzeit.js` e o `contador.js` entram por `<script src="./...">` **sem marca de
versão**. O mecanismo do `VERSAO` recarrega o `engine.html` num endereço novo,
mas o endereço destes três não muda — então o navegador pode continuar servindo
a cópia velha deles. Aqui não doeu (o Pages revalida em ~10 minutos e o conserto
é invisível para quem reza), mas um dia um conserto no `yahrzeit.js` vai
depender disso. Pôr o número à mão no `<script>` é o que o próprio arquivo já
proíbe — *é o jeito de a tela mentir no dia em que alguém esquecer de trocá-lo* —,
então o conserto certo é fazê-los sair da mesma constante, e isso é uma mudança
de carregamento que não cabia nesta rodada.

O worker guarda SÓ: país · nussach · tipo · língua · dia · quantos — e, numa
tabela separada, cidade · país · quantos. Nunca acrescentar IP, identificador de
aparelho, hora ou qualquer coisa que volte a uma pessoa — é a razão de ter sido
escolhido em vez do Google Analytics.

### A cidade, e por que ela fica SEM O DIA (15/09)

Ele: *"quero ter os dois números: quantos Kadishim você disse no seu aparelho
(sem identificar) e quantos Kadishim o mundo disse (por cidade ou país)"*.

A cidade vem do próprio Cloudflare (`request.cf.city`), como o país já vinha —
nada de rastreador, nada a perguntar a quem reza. **Mas ela mora numa tabela
própria, sem o dia, e isso é privacidade e não arrumação:**

> *"cidade X, dia 15/09, 1 Kadish"* é quase um nome numa cidade pequena — quem
> sabe que alguém daquela comunidade está de luto fecha a conta sozinho. Sem o
> dia, a mesma linha diz apenas "já rezaram daqui".

Pelo mesmo motivo a tabela das cidades não tem nussach nem língua: cruzar três
coisas numa cidade pequena volta a apontar para uma pessoa. E quando o Cloudflare
não souber a cidade, **a linha não entra e o Kadish continua contando** no total
e no país — a lista fica mais curta, nunca some um Kadish.

**A checagem foi provada ao contrário**, que é o que vale: pondo o `dia` na
tabela das cidades de propósito, o `testar-contador.mjs` acusa
`pais, cidade, dia, n` e reprova. Sem isso seria só uma promessa escrita.

E o `contador.html` passou a mostrar as duas contas na mesma tela — a do
aparelho em cima, a de todo mundo embaixo, com as cidades acima dos países. A
cidade aparece com o país ao lado: **há Belém no Brasil e Belém em Israel**, e
sem o país as duas viram uma linha só aos olhos de quem lê. Quando não houver
cidade nenhuma, a seção inteira não aparece — uma tabela vazia pareceria defeito.

### "Voce consegue ajustar o cloudflare?" — NAO, e medido (15/09)

Ele perguntou, e a resposta exigiu medir em vez de afirmar. **Dois bloqueios
independentes, e os dois valem:**

```
credencial de Cloudflare neste ambiente : nenhuma
wrangler instalado                      : nao

CONNECT api.cloudflare.com:443
  < HTTP/1.1 403 Forbidden
  CONNECT tunnel failed, response 403
```

O 403 e o **proxy deste contêiner negando o tunel de saida** — e aqui a medida
VALE, ao contrario do `kadish.app` em 13/09. A diferenca e a pergunta: "eu
alcanço?" é respondida pela recusa; "o site esta no ar?" nao pode ser respondida
por um proxy que responde no lugar do site. *A mesma recusa serve de prova numa
pergunta e nao serve na outra.*

E mesmo que ele me desse um token, nao adiantaria — o bloqueio da rede continua.
Um token capaz de criar Worker e banco e a chave da conta dele; nao e caso de
pedir.

**O que deu para fazer daqui:** pôr o `worker.js` num documento do Drive dele,
como o do Apps Script, para ele so copiar no computador. **Conferido depois de
criado**, contra o arquivo do repositorio: 137 linhas identicas, **as 6 crases
do SQL preservadas** (o Google Docs mexendo numa crase quebraria o SQL calado) e
`node --check` valido. A primeira volta desta conferencia leu **um arquivo
vazio** — o heredoc esperava uma entrada que eu nao mandei — e respondeu
"VALIDO" sobre nada. Mais uma checagem que nao media nada, pega a tempo.

**Continua faltando ele criar a conta do Cloudflare** (pendente desde 21/08).
O `COMO-LIGAR.md` agora abre dizendo **faça num computador**, e diz por quê: o
passo de colar o código num editor dentro do navegador é o que mais dá trabalho
num tablet, e **eu não tenho como testar isso daqui**. Depois do Apps Script de
15/09, não escrevo mais "dá para fazer do iPad" sem ter visto.

**A lista de origens do worker ficou para trás quando o endereço mudou
(14/09).** O `ORIGENS` do `worker.js` só tinha
`https://erezchalom-a18y.github.io`, e um pedido vindo de outro lugar **não
soma** — de propósito. Com o app em `kadish.app`, o dia em que ele ligasse o
contador nada seria contado, **sem uma mensagem de erro em lugar nenhum**: o
worker responde 204 igual. O próprio arquivo pedia isso por escrito (*"se um
dia o endereço do app mudar, acrescente o novo aqui"*) e ninguém acrescentou.
Agora estão os três — `kadish.app`, `www.kadish.app` e o antigo, que continua
valendo enquanto o GitHub Pages redireciona. Mesma família do `canPlayType` e
do `temState`: **um caminho desligado que ninguém visita não acusa nada.**

## Pendências de conteúdo (não são de código)

- Revisão do rabino: glossario.json (42 entradas × 8 línguas) e as regras de
  ritos.json. O documento que vai ao rabino é o ESCOLHA-RABINO.pdf.
  (O CLAUDE.md citava revisao-rabino.html; esse arquivo nunca existiu no
  repositório — mesmo caso do alinhar-global.py.)
- Direitos: entradas origem=tehilat_hashem no glossario vieram de siddur
  publicado; decisão pendente. As 7 línguas além do pt são rascunho de IA
  (origem=claude) — precisam de revisão humana.
- Ouvir os 12 versos de OUVIR-PRIMEIRO-v2.md — a lista curta, onde a auditoria
  de 20/08, o sinal e o Whisper concordam. O OUVIR-PRIMEIRO.md (v1, 36 suspeitos
  em 28 versos) fica como registro do que foi medido.
- Levar o ESCOLHA-RABINO.pdf ao rabino (170 itens, 60 páginas).
- **O ENDEREÇO do app, e ele está pensando (10/09).** Ele: *"queria mudar o link
  para outro nome, erez.chalom é meu nome"*. Em
  `erezchalom-a18y.github.io/tefila-kadish` a parte antes do `.github.io` é o
  usuário dele. Três caminhos, apresentados a ele: renomear só o repositório
  (não resolve — o nome fica); uma organização no GitHub, grátis
  (`kadish-app.github.io/tefila-kadish`); ou domínio próprio, US$ 10–15 por ano
  (`kadish.app`), que é o recomendado — o endereço passa a ser dele, e se um dia
  sairmos do GitHub os panfletos pendurados continuam funcionando. Ele pediu
  para pensar; **nada foi mexido.**
  **A consequência que importa: o QR e o endereço andam juntos.** Enquanto isto
  estiver aberto, NÃO imprimir e pendurar os panfletos — papel na parede ninguém
  troca. Refazer os 8 PDFs é `node gerar-panfleto.mjs`.
  (Não deu para conferir daqui se os nomes estão livres: a rede deste ambiente
  bloqueia consulta de registro de domínio — 403 no proxy.)

## A auditoria do português — RESPONDIDA E APLICADA (24/08)

`revisoes/AUDITORIA-PT-2026-08-24.md` esteve listada como pendência aqui até
30/08, e não era. Ele respondeu os 10 itens no mesmo dia 24/08, em duas rodadas
(`revisoes/pt-2026-08-24-a.txt`, os 6 que ele entendeu de cara; e `-b.txt`, os 4
restantes depois de eu explicar), e tudo entrou por `aplicar-revisao.mjs`.
Conferido item a item contra os arquivos de hoje: os 10 estão como ele decidiu.

Ficam duas coisas registradas, porque são o tipo de coisa que some:

1. **No item 3 ele desfez o "emanada" que tinha decidido no dia anterior**, e
   isso é decisão dele, não engano meu: a auditoria listou as três aberturas com
   a dele entre elas, e ele escolheu outra — hoje é "paz em abundância **vinda**
   dos céus". O "emanada" tinha levado três rodadas (`pt-2026-08-23-c.txt`). Se
   um dia alguém achar o -23-c e quiser "corrigir" para emanada, é isto aqui que
   diz que não.
2. **O "seu povo" a mais e o "nossos sábios" ficam**, por decisão dele ("pode
   manter", "fica sabios"), mesmo não estando no aramaico. Não são erros
   pendentes; são escolhas dele.

A lição sobre esta CHECAGEM DE PENDÊNCIA: uma lista de "esperando ele" tem de ser
conferida contra os DADOS antes de ser repetida. Esta ficou seis dias pedindo
uma resposta que já tinha sido dada e aplicada.

## A noite em que ele passou os 8 (24/08)

Com a fita contínua na mão, o Erez ouviu os 8 Kadishim e mandou 8 recados —
**159 correções de ouvido**. Estão em recados/, entraram por aplicar-recado.mjs
e viraram âncoras. O resultado, medido pelo checar-sincronia.mjs:

| | palavras | apontamentos |
|---|---|---|
| ashkenaz_yatom | 75 | 0 |
| ashkenaz_derabanan | 118 | 0 |
| chabad_yatom | 80 | 1 (o "di" com 0,15s — ele mesmo separou o par colado) |
| chabad_derabanan | 121 | 0 |
| sefard_yatom | 81 | 0 |
| sefard_derabanan | 124 | 1 (o Whisper cortando o amên; ver acima) |
| sefaradi_yatom | 91 | 0 |
| sefaradi_derabanan | 125 | 0 |

Duas coisas para quem ler isto amanhã e achar que piorou:

1. **A concordância com o Whisper CAIU** (de ~100% para 60–113 de cada total),
   e isso é o esperado: em cada lugar onde ele arrastou, o ouvido dele passou a
   discordar do Whisper. Vale o ouvido dele (regra 1). Não realinhar por
   conteúdo em cima disto sem falar com ele — o realinhador respeita as
   âncoras, mas mexeria em tudo o mais.
2. **O fala_inicio do sefaradi_yatom mudou de 0,46 para 0,16.** Ele arrastou o
   Yitgadal para antes do que o arquivo chamava de começo da fala, e tinha
   razão: há um bloco de voz em 0,16~0,40. O corte do áudio (cortes.json) não
   foi tocado.

## Decisões escapadas do Erez (25/08)

Nem toda decisão dele vale nos 8. Duas apareceram em 25/08 e não cabem no
formato dos recados (que casam por conteúdo e por isso pegam os 8):

- **O hebraico do "Yitbarêch veyishtabach veyitpaêr" com tsere** — só no
  ashkenaz e no chabad. Os nussachim divergem de verdade nessa palavra, e os
  sidurim também. Sefard e sefaradi ficam com o patach (veyitpaar).
- **As glosas de UM verso**, sem mexer nas mesmas palavras nos outros. O "kol"
  com a glosa "todas" está em 29 lugares; virar "todo o povo" em "leela min kol
  birchatá" daria "acima de todo o povo das bênçãos".

Para isso existe **aplicar-decisoes.mjs**, que lê revisoes/decisoes-<data>.json
(escrito à mão, a partir do que ele mandou) e aplica cada uma no escopo pedido.
Prova antes de gravar: nenhum tempo mudou, **nenhuma LETRA do hebraico mudou**
(só o nikud — mudar letra é outro texto, e isso é do rabino), as outras 7
línguas intactas, as âncoras valendo, e cada verso é a soma das suas palavras.

**A armadilha do glossário, e o conserto.** A chave do glossario.json ignora o
nikud, então dois nussachim com o mesmo texto e nikud diferente caem na MESMA
entrada. Sem conserto, a rodada seguinte do aplicar-glossario.mjs desfaria a
transliteração dele, sem aviso — é o mesmo caso que já obrigou o
aplicar-revisao.mjs a escrever nos dois lugares. Agora a entrada aceita um
`por_nussach`, e o aplicar-glossario.mjs o respeita. Há prova disso: rodá-lo
depois não desfaz nada.

## Começar em qualquer palavra (25/08)

Ele pediu: *"tanto no modo reza ou no modo treino, deveria permitir começar de
qualquer palavra, hoje só começa na primeira"*.

Tocar numa palavra já abria o balão com o significado dela, e isso ele usa —
trocar esse toque por "toca daqui" tiraria uma coisa para dar outra. Então o
balão ganhou um botão: **▶ Começar aqui** (nas 8 línguas, na tabela I18N).

O que não bastava era mover o relógio. O Modo Treino conta verso pelo que veio
antes (`versoAnterior`), e cair no meio do Kadish sem re-armar esse contador
fazia o verso seguinte ser lido como "acabou um verso" — a pausa vinha na hora
errada. A repetição tinha o mesmo problema: o contador era do verso de onde ele
saiu. `SYNC.comecarEm(vi, wi)` põe o relógio na palavra, re-arma o contador no
verso dela, zera a repetição e o "parado no fim do verso", e toca.

O testar-treino.mjs cobra as duas coisas nos dois modos, e mais uma: começando
no meio, a pausa do Modo Treino tem que vir no fim DAQUELE verso.

## O que ele mandou tirar e mudar no treino (27/08)

Seis recados numa mensagem só, depois de ver a v9 no computador.

1. **Entra com 3 repetições por verso.** `TREINO_REPETICOES = 3`, e tem que ser
   um dos números do `REPEAT_CYCLE` — senão o botão de repetição pula o valor
   atual no primeiro toque e ele perde o controle do que está ligado. Sair do
   treino desliga (o "está repetindo" dele foi literal, em 26/08).
2. **A tradução sai do treino; o hebraico é escolha dele.** Ajustes → "No Modo
   Treino mostrar": *Só transliteração · Hebraico + transliteração · Tudo*. A
   transliteração nunca sai — é ela que a boca lê. Vale SÓ dentro do treino: as
   classes ficam no body, mas o CSS delas está preso a `.modo-treino`.
3. **A "engasgada" na troca de frase era o silêncio DESIGUAL.** Medido quadro a
   quadro: nenhum pedaço tocado duas vezes, nenhum salto, nenhuma volta. O
   silêncio é que era metade da duração de cada verso — 2,00s, 1,32s, 1,03s. O
   ouvido não conta segundos, conta ritmo, e ritmo que muda a cada compasso é
   exatamente o que se chama de engasgo. Agora é `RESPIRO = 900ms`, **igual**
   entre versos e entre repetições. Entre repetições não havia silêncio nenhum —
   era esse o engasgo que fez a repetição 2× ser desligada em 26/08.
   O `checar-treino-fita.mjs` passou a exigir CONSTÂNCIA (varia ≤ 150ms), não só
   "é curto?". Se alguém voltar a calcular o silêncio a partir do verso, fica
   vermelho antes de ele precisar ouvir de novo.
4. **A faixa "MODO TREINO · PAUSA APÓS CADA VERSO" saiu.** Quem apertou o botão
   acabou de ler o que ela dizia. O aviso continua no toast — que passou a dizer
   a VERDADE: era texto fixo com "repetição 2×" escrito dentro e continuou
   dizendo isso os dois dias em que a repetição esteve desligada.
5. **Os pictogramas "em pé · em minyan (10) · em voz audível" saíram.** Eu tinha
   escrito aqui que eles FICAVAM porque eram instrução e não enfeite. A instrução
   continua valendo, mas quem decide o que ocupa a tela dele é ele. A informação
   não se perdeu: o minyan está no painel da ℹ e "recitado em pé" na linha ao
   lado do título. Os dados por verso (`pictograms: [...]`) ficam intactos.
6. **Tela grande.** "no computador está muito pequeno, o espaço grande." A
   coluna tinha os mesmos 720px do celular e a letra os mesmos 28px, calibrados
   para um iPhone a 30cm do rosto. Agora crescem juntas: 880px/34px a partir de
   1000px de tela, 1040px/40px a partir de 1400px. **As regras têm que vir DEPOIS
   da regra base no arquivo** — pus antes e não pegaram, porque a base vinha mais
   abaixo e ganhava por ser a última. Medido: o verso mais largo rende 948px dos
   976px úteis. A coluna não está larga demais; o vazio à esquerda é dos versos
   CURTOS, e isso é o hebraico alinhado à direita, que é como se lê.

**E um defeito achado no meio, que não era do treino:** uma busca antiga podia
RELIGAR o áudio depois de ele mandar parar. `irPara` guardava "estava tocando" e,
ao terminar — o que pode ser 1,5s depois, pela rede de segurança —, mandava
tocar. Trocar Treino→Reza depressa fazia a voz voltar sozinha. Agora cada busca
tira uma ficha e só religa se a ficha ainda for a última E o app ainda achar que
está tocando.

## Reza | Treino: os dois caminhos sempre à vista (28/08)

Ele disse: *"dar um destaque maior para o modo treino — ele só aparece quando
clicado e o usuário não sabe de sua existência"*. Tinha razão, e o defeito era
de **linguagem**: havia UM botão que trocava de nome. Escrito "Modo Reza", ele
não dizia se aquilo era o estado em que se está ou o destino de apertá-lo — e de
nenhuma das duas leituras saía que existe um Modo Treino. Quem nunca apertou
nunca soube.

Agora são dois botões num segmentado (`.modo-switch`): **Reza | Treino**. O aceso
é onde você está; o apagado (opacidade .62) não pode sumir — é ele que conta que
o outro modo existe. Os rótulos são curtos de propósito (`modo_reza_curto` /
`modo_treino_curto` nas 8): o segmentado já diz "modo" pela forma, e repetir a
palavra nos dois lados só ocupava a barra.

Duas coisas que o teste cobra e não podem se perder:

- **Tocar no modo em que ele JÁ está não faz nada** (`irParaModo` sai cedo). É o
  toque mais provável de todos — o de quem só quer conferir onde está — e antes
  ele reiniciaria a reza e religaria a repetição.
- Os botões têm 30px de altura, que é o piso do projeto: dedo de quem reza de pé,
  com o sidur na outra mão.

Os ids: `#rezaToggle` e `#treinoToggle`. O `#treinoToggle` continua com o nome
antigo de propósito — é por onde os testes entram no treino desde o começo.

## O iPad que não obedece (28/08) — e o que aprendi com isso

Ele abriu no iPad, **com a v11 na tela**, e o Modo Treino continuava errado:
*"começa no veyitkadash, falando bealma, e depois veyitkadash"*. Aqui as doze
checagens estavam verdes.

**Estavam verdes e não valiam nada para aquela pergunta.** Todas medem o mesmo
navegador — um Chromium de servidor, onde pedir 0,18s põe o áudio em 0,18s ao
milissegundo e o relógio anda de 19 em 19 ms. O aparelho dele não é assim, e
nenhuma delas teria como perceber. (Ele usa o Chrome no iPad; não muda nada — no
iOS todo navegador roda o WebKit por baixo, por regra da Apple. **Um app nativo
também rodaria**, então empacotar não resolveria isto.)

**Três suposições do código que só valiam no Chromium**, todas consertadas:

1. `ancorar(destino)`, com o comentário *"aqui a posição é EXATA: fomos nós que
   pedimos"*. Era falso fora do Chromium. O modelo passava a mentir, e é o modelo
   que manda no fim do verso e no destaque. Agora ancora no que o aparelho DIZ.
2. `chegou()` tentava a busca de novo UMA vez se caísse fora do lugar. Contra um
   desvio sistemático isso não serve: a segunda tentativa cai no mesmo lugar
   errado. Agora o desvio é MEDIDO e compensado, e onde a busca é exata ele mede
   zero e nada disso entra em ação.
3. **O app mandava tocar com a busca ainda em voo.** O respiro contava do
   instante da pausa, e o ▶ tocava na hora. Onde a busca é instantânea dá na
   mesma; onde demora, a voz sai do lugar VELHO e só depois o áudio pula. Agora
   `buscasEmVoo` conta as buscas a caminho e `quandoChegar()` segura o play.

**O que eu NÃO consegui:** reproduzir o relato dele. Rodei cinco perfis de
aparelho, incluindo um "iPad no pior dia", e nenhum falha — nem o código de
antes dos consertos. Então os três consertos acima são corretos e defensáveis,
mas **não são a prova de que o iPad dele sarou**, e não devo dizer que são.

Por isso existe o **diagnostico.html**: ele abre no iPad, aperta um botão e o
aparelho mede a si mesmo (busca exata? erra para um lado só? relógio grosso?
a .75× é respeitada? volta a tocar sozinho? o que está guardado no localStorage?)
e monta um texto para ele copiar e mandar. Sem número de aparelho de verdade,
qualquer conserto meu é chute — e chute já custou três rodadas dele.

## O formato do áudio, e o caminho que ninguém media (28/08)

O diagnóstico rodado no iPad dele resolveu a dúvida, e o resultado **derrubou a
minha hipótese**: no aparelho dele a busca é EXATA (0 ms de erro em 6 alvos) e o
relógio anda de 53 em 53 ms. Nada de desvio de busca. O que apareceu foi outro:

```
mp3: "maybe"   ogg: "probably"
```

O app escolhia o formato assim:

```js
_formato = a.canPlayType('audio/ogg; codecs=vorbis') ? 'ogg' : 'mp3';
```

com o comentário *"O Safari (iPad e Mac) NÃO toca Ogg Vorbis"*. Era verdade
quando foi escrito; o iOS 26 toca. **Duas coisas erradas nessa linha:**

1. `canPlayType` devolve TEXTO — `''`, `'maybe'` ou `'probably'` — e tanto
   `'maybe'` quanto `'probably'` são verdadeiros num `if`. Aquele ternário nunca
   perguntou "toca Ogg melhor?"; perguntou "sabe alguma coisa sobre Ogg?".
2. **O iPad dele caiu, calado, num caminho que nenhuma das 14 checagens cobre:**
   todas passam `?audio=mp3`. A sincronia foi conferida no MP3, o Modo Treino
   foi medido no MP3, e ele estava ouvindo o Ogg.

Agora o formato é **MP3 em todo lugar**. O Ogg não pagava nada em troca: o MP3
daqui é até MENOR (1,95 MB contra 2,08 MB no chabad_derabanan) e toca em tudo.
Os dois arquivos são idênticos ao milissegundo (correlação cruzada: 0,0 ms de
deslocamento; primeira voz em 0,175s no Ogg e 0,173s no MP3), então trocar não
mexe em número nenhum de sincronia. `?audio=ogg` continua forçando o Ogg.

**A lição, que vale além deste caso:** um `if` sobre o que o navegador *diz que
talvez* consiga fazer é um desvio de caminho que ninguém vê. Se houver dois
caminhos, ou os dois são medidos, ou só existe um.

O `tefila_audio_src = tts` que apareceu no localStorage dele é inofensivo com a
sincronia ligada (o `playFullPrayer` retorna antes de chegar ao TTS), mas o nome
engana — é dívida a arrumar um dia.

## O relógio que mediu a si mesmo (28/08) — erro meu, e o conserto

Entre a v13 e a v15 eu pus no ar uma **compensação de busca**: o app media quanto
o aparelho errava ao procurar uma posição e passava a pedir compensado. Escrevi
para um desvio que eu SUPUS que o iPad dele tivesse.

A medida que ele mandou do aparelho mostrou o contrário: **a busca lá é exata,
0 ms de erro em seis alvos**. Não consertava nada. E quebrava.

O jeito como ela aprendia o desvio era: pedir x, ler `currentTime`, tirar a
diferença. Só que **no iOS o `currentTime` vem arredondado para baixo**, até um
quarto de segundo. Ela media um erro negativo que não existia, concluía que o
aparelho cai antes do pedido, e passava a pedir tudo ADIANTADO — dessincronizando
o app inteiro. No Chromium o relógio é fino, media zero, e nada aparecia. Ele viu
em minutos, no iPhone: *"o áudio não está sincronizando, isso já estava 100%
certo"*.

**Não se mede o erro de um relógio com o próprio relógio.** Se um dia houver
prova de desvio de busca num aparelho de verdade, a compensação volta — medida
contra o SINAL, nunca contra o `currentTime`.

O que ficou da rodada, e é sólido:

- `irPara` só ancora na posição MEDIDA quando o navegador avisou que a busca
  acabou (`seeked`). Pela rede de segurança a busca pode nem ter acontecido, e aí
  vale a intenção.
- `buscasEmVoo` + `quandoChegar()`: o app não manda tocar com a agulha a caminho.
- A trava de duração (abaixo), que é a que realmente pega o defeito dele.

## A trava que faltava: o arquivo dura o que a fita diz? (28/08)

A medida do iPad trazia esta linha, que eu quase deixei passar:

```
buscas no OGG (duracao 111.35145833333333)
```

O arquivo dura **121,603s**. O aparelho dele decodificava o Ogg com uma linha do
tempo **10,25 segundos mais curta — 9,21% adiantado**. Não era a busca, não era
o relógio, não era o Modo Treino: era o áudio correndo depressa demais, e
piorando verso a verso.

| verso | acaba em | adianto no iPad dele |
|---|---|---|
| 1 | 4,38s | **403 ms** ← o "bealma" |
| 2 | 7,04s | 648 ms |
| 3 | 9,12s | 840 ms |
| 6 | 19,78s | 1,8 s |

A sincronia inteira é uma regra de três contra o relógio do arquivo. Se esse
relógio está errado, nada em cima dele pode estar certo — e o app não tinha como
saber, **porque nunca perguntou**. Agora pergunta quando o áudio carrega, e avisa
nas 8 línguas (`toast_audio_torto`). O `checar-plataformas.mjs` confere as duas
metades: calado no arquivo certo, avisando no arquivo torto.

## O Ogg de 48kHz e o iOS 26 (28/08) — e as páginas que quase corromperam as âncoras

Confirmado nos DOIS aparelhos dele, com o mesmo número: o WebKit do iOS 26
decodifica o nosso Ogg Vorbis de 48kHz com uma linha do tempo de **111,351s**
onde o arquivo tem **121,603s** — 9,21% adiantado. Não é um aparelho com defeito;
é o decodificador do sistema. O MP3 no mesmo aparelho lê 121,632s (certo, com o
enchimento normal do codificador).

O `engine.html` já passou a usar MP3 sempre. **Mas a mesma linha quebrada estava
em mais dois lugares**, e num deles era pior:

- **`sincronia.html`** — é onde ele ARRASTA as palavras ouvindo, e o que ele
  arrasta vira âncora. Um defeito do decodificador do aparelho estava a um toque
  de entrar no `ancoras.json` como se fosse o ouvido dele. Isso é a regra 1 das
  invioláveis pelo avesso: em vez de medição passar por cima do ouvido dele, o
  ouvido dele seria contaminado pela medição errada do aparelho.
- **`conferidor.html`** — existe para ele ouvir e reportar o segundo exato. Com
  o áudio correndo depressa, o segundo que ele reporta está errado.

Os dois passaram a `return 'mp3'`, sem `canPlayType`.

**As 159 correções de 24/08 estão limpas.** Testado: se ele tivesse arrastado
ouvindo o Ogg torto, os arrastos teriam uma deriva PROPORCIONAL ao instante —
9,21% crescendo ao longo do Kadish. A inclinação medida é 0,00% nos 8, e a
mediana do arrasto é 0 ms. Independentemente disso, o `checar-sincronia.mjs`
(que compara com o sinal medido) dá zero em "verso errado" nos 8. Nada a refazer.

**A regra que fica:** um `if` sobre o que o navegador *diz que talvez* consiga
fazer é um desvio de caminho que ninguém vê. Se houver dois caminhos, ou os dois
são medidos, ou só existe um. Foi assim que o iPad dele passou dias num caminho
que nenhuma das 14 checagens cobria.

## O "bea" no fim de cada frase (28/08) — e por que era estrutural

Ele, no iPhone e no iPad, já com a v16: *"no final da frase dá para ouvir o começo
da outra (bea) antes de recomeçar a frase. na segunda também (ve), na terceira
também (ve)"*.

Medido nas **153 fronteiras de verso dos 8 Kadishim**, e não tem exceção:

| | |
|---|---|
| silêncio **antes** da fronteira | 320 a 760 ms (mediana 600) |
| silêncio **depois** da fronteira | **0 ms — nas 153** |

E é assim **por construção**: as palavras se encostam na fita (o fim de uma é o
começo da seguinte), então a última palavra do verso engole a respiração do
rabino e só termina quando a próxima já está soando. "Parar no fim do verso" era
parar no instante exato do ataque seguinte, com 20 ms de margem (`ANTECIPA`).

No Chromium a pausa cai no milissegundo e não se ouve nada — por isso as
checagens ficavam verdes. Num aparelho de verdade, com relógio de 27–53 ms e som
já no buffer, escapa o ataque: o "bea", o "ve".

**O conserto não é apertar a conta, é parar onde a VOZ acaba.**
`medir-fim-da-voz.py` mede esse instante e escreve `fim-da-voz.json`; o app o lê
e o Modo Treino para ali. Ganho medido: a folga até o ataque seguinte passou de
20 ms para **325 a 665 ms**, e o corte no fim da voz é **0 ms** — nada se perde,
o rabino já tinha calado. Se o arquivo faltar, o app volta ao comportamento
antigo sozinho.

**Duas contas para a mesma pergunta, de novo.** Há DOIS caminhos que encerram o
passo: o alarme de relógio de parede e, se ele falhar, o quadro que vê o relógio
cruzar o ponto. Mudei só o primeiro, e o segundo continuou parando na fronteira —
no chabad_yatom a checagem mediu a parada a **16 ms** do ataque seguinte. Agora
os dois chamam `pontoDeParada(passo)`, que é uma função só.

## O destaque lia o relógio errado (28/08)

Achado no mesmo dia, e é a metade visível da queixa de sempre ("iluminando as
palavras erradas"): `acender()` lia `audioEl().currentTime` — o relógio CRU. No
iOS ele é um piso: fica parado e salta. O destaque ficava até um salto inteiro
atrasado, e numa palavra curta isso é a palavra toda.

O app **já sabia** a posição boa: `posicaoEstimada()` conta por relógio de parede
desde a última âncora e usa o relógio do áudio só como piso. É ela que manda no
fim do verso desde 26/08. Só o destaque continuava perguntando ao relógio cru.

Medido no perfil "iPad no pior dia" (relógio de 250 ms): quadros em que a tela
acende uma palavra e o áudio toca outra caíram de **13% para 1%**. O limite do
`checar-plataformas.mjs` desceu junto, de 12% para 4% — aceitar 12% seria guardar
lugar para o defeito voltar.

**As checagens que precisaram mudar de pergunta** (e ficaram mais exigentes, não
menos): "buracos na fita" agora pergunta se ficou VOZ sem tocar, não se ficou
fita — pular a respiração é o pedido dele, não defeito; e "a parada caiu perto da
fronteira" virou "a agulha ficou estacionada no começo do verso seguinte", que é
o que o app de fato faz e que faz o ▶ entrar limpo.

## Trocar de Kadish e de modo no meio da reza (30/08)

Ele: *"ao passar de um kadish para outro ou de reza para treino dá erro, de
sincronia, etc"*.

**Nenhuma das quinze checagens trocava de nada com o app rodando.** Todas abriam
um Kadish, mediam e fechavam. Por isso ninguém viu que **trocar o tipo de Kadish
nunca funcionou**: o ouvinte chamava `temState()`, que mora dentro do módulo SYNC
e nunca esteve visível ali. Cada toque lançava *"temState is not defined"* dentro
de um `setTimeout`, morria calado, e o `SYNC.trocar()` logo depois nunca rodava —
o rótulo do botão trocava e o áudio e o texto ficavam no Kadish anterior.

E o segundo: trocar o `src` do áudio faz o navegador **parar e zerar o relógio**,
e nada religava. Pior, a âncora continuava com o instante do Kadish ANTERIOR — e
desde 28/08 é a âncora que manda no destaque. Agora `montar()` guarda se estava
tocando, zera o modelo junto com o áudio, e no fim volta ao começo do Kadish NOVO,
tocando se estava tocando. Trocar de Kadish é escolher outro Kadish, não pausar
a reza.

**checar-trocas.mjs** faz oito trocas em sequência **sem recarregar a página** —
de propósito: defeitos deste tipo são de ESTADO QUE SOBRA, e estado que sobra só
aparece quando se troca várias vezes seguidas. A pergunta é sempre a mesma: depois
da troca, a palavra acesa é a que está soando? Roda também com `GROSSO=0.25`, o
relógio grosso do iOS.

## As palavrinhas passam a ler a frase, nas 7 línguas (30/08)

Ele: *"gostaria que as evoluções que fiz em português fossem feitas nas traduções
nas outras línguas, como exaltado e santificado seja seu grande nome (no inglês
está his name great)"*.

O defeito não estava onde parecia. A tradução do VERSO está certa nas 8 línguas —
"Exalted and sanctified be His great Name". Erradas eram as **palavrinhas**, uma
por palavra hebraica: em fila davam *"Exalted and sanctified His Name great"*,
porque seguiam a ordem do hebraico. Em **44 dos 47 versos** no inglês, 43 no
alemão, 41 no espanhol e no francês, 39 no italiano, 36 no russo, 15 no hebraico.
Em português, 5 — porque ele já tinha arrumado.

**alinhar-glosas.mjs** + `fontes/glosas-alinhadas.json`. A regra que torna isto
seguro, e é o coração do arquivo:

> as glosas, juntas com espaços, têm de dar **exatamente** a frase que já existia
> naquela língua.

Com isso o único grau de liberdade é ONDE CORTAR — nenhuma palavra nova pode
entrar, e a regra 5 das invioláveis continua de pé: a autoridade continua sendo
quem escreveu a frase, não quem a repartiu. Um corte mal posto faz uma palavra
acender uma posição adiante; nunca inventa tradução. **Ao escrever os cortes eu
errei 46 de 329 na primeira volta** — pus os pedaços na ordem do hebraico — e foi
essa conferência que os pegou.

Escreve nos DOIS lugares (sync/*.json e glossario.json), pela lição de 23/08. Há
prova de que rodar o `aplicar-glossario.mjs` por cima não desfaz nada.

Resultado: as 7 línguas foram de 36–44 versos fora para **zero**. O português
continua com 5, que são decisões dele e não foram tocadas — em quatro é só
pontuação (vírgulas e o "e" final de uma enumeração) e em um o "Ele fará" da fila
contra o "que Ele faça" da frase. Ficam para ele decidir.

## Três mudanças em dois dias, e o que isso custou (30/08)

Entre a v17 e a v19 eu subi três mudanças de comportamento sem ele testar entre
elas: o ponto de parada do treino, o destaque lendo outro relógio, e um bloco
novo no `montar()` para consertar a troca de Kadish. Ele voltou dizendo *"a versão
17 estava perfeita na sincronia na reza e treino, agora está tudo errado"* — e
**nem ele nem eu tínhamos como saber qual das três foi**.

Aqui as dezesseis checagens estavam verdes, e a medida do desencontro entre a
palavra acesa e a que soa dava 1% na v19 e 1% na v17. Ou seja: **eu não sabia, e
continuo não sabendo, o que aquele bloco fazia no aparelho dele.**

O que fiz foi desfazer, não consertar por cima: o `engine.html` voltou byte a byte
ao da v17. Saiu junto um defeito real que eu tinha achado no caminho — trocar o
TIPO de Kadish nunca funcionou, porque o ouvinte chamava `temState()`, que não
existe naquele escopo, e o erro morria calado dentro de um `setTimeout`. Ele volta
sozinho, num commit que mexa só nisso, para ele poder testar uma coisa de cada vez.

**A regra que fica, e vale mais que qualquer conserto:** uma mudança de
comportamento por versão, e esperar ele dizer que está bom antes da seguinte.
É mais lento, e é o único jeito de saber o que quebrou quando quebrar.

## O botão de mudo, e o "Silencioso" que não silenciava (01/09)

Ele: *"quando desabilito o som nas configurações o som continua, favor corrigir.
gostaria de incluir um ícone em cima para bloquear o som"* — com o desenho do
alto-falante cortado por um círculo vermelho.

**Eram três defeitos numa linha só de Ajustes, não um.**

1. **O "Silencioso" não silenciava.** `applyAudioSource` só punha
   `state.disableTTS`, que cancela a voz sintetizada do navegador — e essa nunca
   soa com a sincronia ligada, porque o `playFullPrayer` retorna antes de chegar
   lá. A gravação do rabino continuava tocando, exatamente como ele descreveu.
2. **O rótulo mentia duas vezes.** "Áudio: Voz do dispositivo | Silencioso" — o
   app nunca toca voz do dispositivo, e o silencioso não silencia. Virou
   **"Som: Ligado | Mudo"**.
3. **Estava em português nas 8 línguas.** As chaves `audio_tts` e `audio_silent`
   nunca existiram na tabela I18N, e o `applyI18n` **ignora em silêncio** a chave
   que não existe (`if (t[key])`). Violação da regra 6 que ninguém via.

**O botão fica no alto**, e não dentro do menu, porque silenciar é coisa de quem
está rezando AGORA — o telefone tocou, alguém entrou na sala. O risco vermelho
só aparece quando está mudo, e as ondas somem junto: é ele que diz o estado sem
precisar de legenda.

**Mudo não é pausa, de propósito.** A reza continua andando e o destaque continua
acompanhando. Quem silencia no meio do Kadish quer que a reza siga.

**Uma conta só para "está mudo?"** (`aplicarSom`), lida e escrita pelo botão do
alto E pela linha dos Ajustes. Se fossem duas, elas se contradiriam — é o defeito
que este projeto já pagou caro mais de uma vez. Nada disso toca no módulo SYNC:
a `trava-sincronia.mjs` fica verde.

## A checagem que deixou o português passar, e como ela mudou de pergunta

O `testar-linguas.mjs` nunca abria o painel de Ajustes. Mas abrir não bastava:
procurar palavra portuguesa dá **falso positivo** — "Normal" é "Normal" em
inglês, "Tema" é "Tema" em italiano, "Idioma" é "Idioma" em espanhol. Foi o que
aconteceu na primeira tentativa: 5 línguas vermelhas, todas erradas.

A pergunta exata não é *"sobrou português?"* e sim **"a chave existe na tabela
daquela língua?"**. Sem falso positivo, e pega o app inteiro de uma vez — as 61
chaves da tela, inclusive as escondidas atrás de um botão. Provado que sabe
falhar: tirando `som_mudo` do inglês e do alemão, ela acusa as duas pelo nome.

Mesma classe de defeito do `canPlayType` e do `temState`: **um caminho que
nenhuma checagem visitava.**

## "Sua opinião" nas Ajustes (15/09, v62)

Ele: *"acho que devemos incluir nas configurações, um form curto, pedindo
apenas poucos dados para resposta"*.

**Medido antes de fazer: não existia NADA de contato no app** — nenhum
`mailto:`, nenhum "fale conosco", em nenhum arquivo. Quem quisesse dizer que o
áudio do verso 3 está adiantado não tinha por onde.

**Três campos, e só a mensagem é obrigatória.** Nome e contato são opcionais,
com a razão escrita ao lado ("só se quiser resposta"). Exigir o contato calaria
quem quer dizer uma coisa e ir embora — e num app de enlutados isso é a maioria.

**Fica no FIM do painel, depois da Dedicação.** Não é modéstia: cada pixel de
cabeçalho é Kadish a menos (o piso é 60% da tela para a reza e 40% até o
primeiro verso), e essa briga já custou versões inteiras a este projeto. Ninguém
abre este app para opinar; quem opina procura, e quem procura acha no ⚙. A ordem
do painel é a ordem da importância para quem reza.

### A linha da verdade, e por que ela não é enfeite

O aviso de privacidade promete, nas 8 línguas, que o que se cadastra *"fica
guardado localmente"*. A partir desta versão existe **um caminho em que texto
escrito por uma pessoa SAI do aparelho** — então isso tem de estar dito no lugar
onde se escreve, e não só numa política que ninguém lê:

> *"O que você escrever aqui sai do aparelho e vai para quem cuida do app."*

E sai pouco, de propósito: **mensagem · nome · contato · língua · versão.**
Nunca identificador de aparelho, nunca hora, nunca nada que volte a uma pessoa
que não quis se identificar. É a mesma regra que fez o contador ser escolhido em
vez do Google Analytics. A língua e a versão vão porque são o que permite
entender a queixa ("na v61, em português").

### `ENDERECO_OPINIAO` vazio = a seção não existe

Mesmo padrão do `ENDERECO_GERAL` do `contador.js`, e pela razão mais concreta
possível: **um botão de enviar sem destino é um botão que engole a mensagem de
alguém.** Enquanto a constante for string vazia, o título e o formulário não
aparecem — e somem por **classe** (`display:none !important`), nunca pelo
atributo `hidden`, que é só a folha do navegador e perde para qualquer regra do
autor com `display`. Foi assim que a v59 foi ao ar com o botão de idioma na tela
e a minha checagem jurando que tinha sumido.

Ligar é pôr o endereço ali. Nada mais muda.

**E o `Content-Type` é `text/plain`, com o corpo em JSON.** Não é descuido:
`application/json` obriga o navegador a mandar antes um pedido OPTIONS de
permissão, e um destino que não o responda faz a mensagem morrer sem nunca
chegar — mais um caminho que ninguém visita. `text/plain` está na lista segura
e vai direto; quem recebe lê o corpo como JSON do mesmo jeito.

### A linha que mais importa: "recebido" só depois de um sim de verdade

O app só agradece se a resposta for 2xx. Se não for, ele diz que não deu **e o
texto dela continua na tela** — a única coisa pior que não enviar é apagar o que
a pessoa escreveu. É a regra do projeto escrita em código: um app que serve
enlutados não diz um número que não mediu, e não diz "enviado" o que não sabe
que chegou.

### `testar-opiniao.mjs`, e os dois erros que ela cometeu antes de funcionar

Ela **sabe passar e sabe falhar**: sem endereço cobra que a seção não esteja na
tela; com `--provar` põe um endereço no caminho e exige que ela volte e funcione
— inclusive com o destino respondendo **500**, para provar que o app não mente.
A pergunta "está na tela?" é feita pelo `elementFromPoint`, nunca pelo atributo.

1. **Ela reprovou dizendo que a seção não tinha voltado — e a seção estava lá.**
   O painel de Ajustes ROLA por dentro, a seção é a última dele, e o
   `elementFromPoint` devolve nada para um ponto abaixo da dobra. Medir sem
   rolar até ela é perguntar a coisa errada. É a família da caixa do glifo
   (10/09) e do `scrollHeight` do cartão (11/09).
2. **Ela acusou o espanhol de estar em português, e o espanhol estava certo:**
   "Enviar" em espanhol **é** "Enviar". Procurar palavra portuguesa em palavra
   curta dá falso positivo — exatamente o que aconteceu em 01/09, quando a
   primeira tentativa acusou 5 línguas e as 5 estavam certas ("Normal" é
   "Normal" em inglês). Agora a pergunta é feita no título e na **frase longa**:
   uma frase inteira não colide por acaso; uma palavra de seis letras colide.

### O caminho que eu mandei e que não existia no aparelho dele (15/09)

A planilha **Kadish — opiniões** e o documento com o programinha já estão
criados no Drive dele (feitos daqui, pelas ferramentas do Drive). O documento
foi **conferido depois de criado**, e a pergunta certa era uma só: *aspa torta é
o único jeito de isto quebrar calado* — zero aspas tortas, e o JavaScript passa
no `node --check`. O código do repositório é **idêntico** ao do documento, linha
por linha, para não haver duas cópias que divirjam.

**O que NÃO dá para fazer daqui:** criar e publicar um Apps Script. A ferramenta
do Drive cria e lê arquivos; não cria projeto de script nem publica app da web.

**E o caminho que sobrou para ele eu mandei sem perguntar em que aparelho ele
estaria.** Ele tentou duas vezes: *"não achei o menu extensões"*, depois *"não
tem o menu do alto"*. Os dois estavam certos:

1. **No iPad o menu não existe.** Tocar num link de planilha abre o APLICATIVO
   do Google Planilhas, que não tem barra de menus nenhuma. "Site para
   computador" no Safari não resolve — o Google devolve para o app.
2. **E no computador, abrir pelo link direto pode cair no modo de VISUALIZAÇÃO
   do Drive**, que é uma prévia e também não tem menus. O caminho que não falha
   é `drive.google.com` → dois cliques no nome do arquivo.

É a mesma família do teste que não podia dizer nada (14/09): **antes de mandar
um caminho, conferir se ele existe no aparelho em que ele está.** Ele escolheu
fazer no computador quando estiver nele; o `opiniao-google/COMO-LIGAR.md` abre
dizendo isso, em primeiro lugar.

### O que falta, e é dele

Criar o destino e me passar o endereço. Recomendado, nesta ordem:

1. **Google Apps Script ligado a uma planilha** — grátis, já é Google (ele vai
   criar um formulário para o tefilin de qualquer jeito), as mensagens caem numa
   planilha do Drive DELE e o script pode mandar um e-mail a cada uma. É o único
   dos três em que a mensagem chega na caixa de entrada, que é o que ele precisa
   para responder de um iPad.
2. **O Cloudflare Worker** que já existe para o contador — nosso, mas ele teria
   de ir a um painel ler as mensagens.
3. Um serviço de formulário (Formspree e parecidos) — mais um fornecedor com
   dado pessoal, e por isso o último.

## A v65 — o dia em que a tela de rezar foi refeita (25/10)

Ele passou a tarde desenhando comigo e decidiu treze coisas na tela de rezar,
mais duas que nao existiam. Tudo numa versao so, por decisao dele depois de eu
propor dividir em tres — a regra de "uma mudanca de comportamento por versao"
continua escrita acima, e ele escolheu assumir o risco.

**A conta que vale, medida num iPhone antes e depois:**

| | v64 | v65 |
|---|---|---|
| fileiras de controle no alto | 4 | **2** |
| cabecalho | 203px | **134px** |
| o primeiro verso comeca aos | 279px | **158px** |

### O que mudou, e por que

1. **O nussach mostra so o escolhido**, num chip que abre os quatro. Medido a
   12px (o piso) e no pior caso, que e `Ashkenazi`: os quatro escritos mais os
   dois tipos pedem **469px numa fileira de 369**. Os quatro botoes continuam
   no DOM, escondidos por CLASSE — nunca pelo atributo `hidden`, que perde para
   qualquer regra do autor com `display` (a licao da v59).
2. **Os dois tipos continuam a vista**, decisao dele de 14/09 — com um so nao
   ha comparacao. Numa linha so com os dois escritos faltavam 6,6px; por isso
   sao duas fileiras e nao uma.
3. **Os tres filtros de texto subiram para o cabecalho.** Estavam no fluxo do
   texto, ENTRE a dedicatoria e o primeiro verso, partindo ao meio o bloco que
   ele quer ver inteiro. Sao controle, nao reza.
4. **As tres portas sairam da tela de rezar.** Nasceram em 10/09 porque o
   cartao era o unico caminho para a pagina Aprender; hoje o menu leva la.
5. **O Kadish comeca no "Em memoria de"**, com o fio curto marcando a
   fronteira — a mesma forma que ele escolheu em 09/09.
   **DUAS DECISOES DELE SE CRUZARAM AQUI**, e a saida honra as duas: em 04/09
   ele escolheu "a dedicatoria fica parada no alto acompanhando a leitura".
   Pô-la no fluxo do texto cumpriria o pedido de hoje e quebraria o de setembro
   — ela sairia da tela ao rolar. Ela FICA no alto; o que mudou e o desenho.
6. **O cabecalho nao fecha mais no play.** A v64 tinha acabado de fazer isso, a
   pedido dele. Depois o alto encolheu a duas fileiras finas e ele viu o que eu
   nao tinha visto: *"elimina-se assim a tela rezando"*. Medido: com o
   cabecalho enxuto a leitura da 682px parada E tocando; com o fechamento dava
   671 parada e 728 tocando. Melhor parada, um verso pior rezando — e em troca
   **nao ha duas telas**. Sairam com ele o relogio de 10 segundos, a linha de
   identidade e **a checar-cabecalho.mjs inteira**: um mecanismo que nao existe
   nao precisa de vigia.
7. **Um botao so, `Treino`, com ✕ quando aceso.** Ele: *"ainda nao estou
   satisfeito do modo reza e treino juntos"*. Medido: o segmentado ocupava
   **115,3px de uma fileira de 247,3** para dizer o que a tela ja diz. A licao
   de 28/08 era sobre a palavra MUDAR ("Modo Reza" nao dizia se era onde voce
   esta ou para onde vai), nao sobre haver um botao so — por isso a palavra
   aqui **nunca muda**, e a saida e o ✕.
8. **O Treino e o mudo desceram para a barra do play.** A regra: a barra de
   baixo e o que se usa REZANDO e nunca fecha; o alto e o que se escolhe ANTES.
9. **Rezando, o som vem DESLIGADO**; no Treino, ligado. Decisao dele. E o que
   se quer no minyan. A tela do "Pronto", no fim do passo a passo, avisa.
10. **O repetir virou a segunda linha do Treino**, com os valores a vista —
    ideia dele, e resolveu dois problemas: a barra nao comportava cinco coisas
    (393px numa de 343) e o botao que ciclava calado foi aposentado.
11. **A fileira de cinco menus no pe**: Como usar · Por quem rezo · O Kadish ·
    Onde rezar · Ajustes. O Treino NAO entra: e modo, nao destino.
12. **"Por quem rezo" ganhou porta propria.** Era a segunda funcao do app e so
    se chegava la tocando na dedicatoria. Nao e tela nova: e o mesmo editor,
    aberto ja na secao certa.
13. **Z"L depois do nome, sempre.** Nao e parte do nome: e honra, entao vem
    menor e mais claro. A abreviatura latina serve para homem e mulher sem
    mudar. Em hebraico seria ז״ל, e isso fica para o dia em que as 7 linguas
    voltarem.

### O passo a passo, e a forma que ele tem

Ele: *"o ideal seria um passo a passo onde ele ja configura ou ja entende o que
deve configurar"*. Sao oito telas, e **nao ha desenhos de mentira dentro do
app**: o passo a passo ACENDE o controle de verdade e explica numa tira no pe.

Isso nao e so elegancia. Um mock dentro do app seria uma segunda copia da tela
para envelhecer calada — o defeito que este projeto mais pagou caro. E ha um
ganho que o desenho nao tinha: quem esta no passo da tradicao escolhe a
tradicao ali mesmo, no botao que vai usar depois.

Aparece sozinho na primeira vez, **depois do aviso de privacidade** e nunca por
cima dele: a pergunta e "ele ja respondeu?", que mora no localStorage, e nao "o
aviso esta na tela agora?" — a licao de 10/09. Os textos estao nas 8 linguas em
PASSOS_TXT, na mesma forma do SOBRE.

### Tres defeitos que a medida pegou, e nenhum deles eu teria visto sozinho

1. **O aviso de privacidade passou a cobrir o play e o menu**, que desceram
   para onde ele fica. O `bottom: 96px` escrito a mao virou `peDaTela()`, uma
   conta medida — a mesma que o convite de instalar ja usava desde 10/09.
   Agora ha UMA conta para "onde comeca o pe da tela", e ela olha a barra E o
   menu.
2. **Com o som mudo o audio passa a tocar de verdade** — o navegador bloqueia
   autoplay com som, nao sem ele. Isso expos uma folga antiga na checagem do
   "Comecar aqui": ela esperava 1,2s para medir uma palavra que dura 0,78s, e
   ate a v64 passava por acidente. A pergunta passou a ser ONDE COMECOU: espera
   700ms, PARA o audio e so entao le.
3. **A setinha do chip era o caractere ▾ a 9px** — texto, e o piso do projeto e
   12px. O `testar-telas` acusou nas 28 medidas. Virou desenho em SVG, que e a
   licao do ק de 10/09: um glifo que a fonte nao tenha vira retangulo vazio.

### As checagens: quatro mudaram de pergunta, uma foi apagada

Nenhuma afrouxou, e duas ficaram mais exigentes:

- **testar-treino** perguntava "os dois modos aparecem na barra?" — nao ha mais
  dois. A garantia por tras era *"quem nunca apertou sabe que o Treino
  existe"*, e ela agora se mede assim: ele esta na tela sem apertar nada, diz o
  seu nome, **a palavra nao muda entre os dois modos**, e aceso **mostra o ✕**.
  Sao quatro perguntas onde havia tres.
- **checar-trocas** e **testar-camadas**, **testar-linguas**, **testar-opiniao**
  e **testar-so-portugues** passaram a abrir as coisas **pela porta da frente**
  — o chip do nussach, o item do menu —, que e o caminho de quem usa. Se o chip
  ou o menu quebrarem, elas quebram junto; antes nao quebrariam.
- **testar-dedicatoria** sai do Treino pelo botao unico.
- **checar-cabecalho.mjs foi APAGADA** e saiu do workflow.

A **trava-sincronia.mjs fica verde**: nada disto toca no modulo SYNC, e a
regra 0 continua de pe.

## O caminho de volta ao Kadish (25/10, v66)

Ele, vendo a v65: *"faltou no menu, ir para a tela do kadish, nao?"*

Faltava, e o defeito era muito maior do que um item a menos. Medido antes de
mexer, num iPhone SE:

| | |
|---|---|
| Ajustes rolado ate o fim | o `×` do canto fica a **−628px** — FORA da tela |
| tocando em "Por quem rezo" | o painel abre **JA ROLADO** (697px) e o `×` nasce fora da tela |

Nas tres telas medidas (iPhone SE, iPhone 15, computador), e no computador
tambem. Ou seja: **a porta que eu criei na v65 levava a um painel de onde o
unico caminho de volta visivel era acertar uma faixa fina de fundo escuro no
pe.** O `×` e `float: right` no ALTO de um painel que rola por dentro; o menu
estava em `z-index: 61` e todo painel e `inset: 0; z-index: 300`.

**Nenhuma das onze checagens visitava esse caminho, porque nenhuma ROLAVA um
painel.** E a mesma familia do `canPlayType`, do `temState` e da pagina que
ninguem rolava — com o agravante de estar no caminho que eu tinha acabado de
abrir para ele.

### O conserto nao e um × melhor; e o menu por cima

Cinco `×`, um por painel, seriam cinco contas para a mesma pergunta, cada uma
com o seu risco de rolagem. O menu passou a ficar **por cima dos paineis**
(`z-index: 320` contra os 300 deles), e com isso:

- o caminho de volta esta **sempre** na tela, em qualquer painel, rolado ate
  onde for;
- da para ir de "Ajustes" direto para "Onde rezar" sem fechar nada antes, que e
  o que um menu existe para fazer;
- **o item aceso diz ONDE VOCE ESTA** — a fileira nao tinha isso, e e a outra
  metade do que ele notou que faltava.

Fica abaixo do passo a passo (500) de proposito, e o balao do "Comecar aqui"
subiu para 330: nascendo perto do pe da tela, debaixo do menu ele ficaria
inalcancavel.

### "O Kadish" no menu nao levava ao Kadish — o nome mentia, e era meu

O item lia-se como a tela e abria o painel que EXPLICA o que a reza e. Passou a
dizer **"O que e?"**, com a chave `learn_oque_curto`, que ja existia nas 8 desde
a v52 — **zero texto novo** para essa metade. O id dele continua `mpKadish` de
proposito: e por ele que o `testar-linguas.mjs` abre o painel da info desde a
v65, mesma razao do `#treinoToggle`, que guarda o nome antigo.

O item da casa e o `mpRezar`, **primeiro** e **estreito** (`flex: 0 0 auto`) —
nao um sexto igual. Medido: dando-lhe um sexto da fileira, "Por quem rezo"
quebrava em duas linhas e o menu subia de 51px para 66px.

### A letra do menu estava abaixo do piso, e ninguem via

**11px**, contra o piso de 12px do projeto. Passou porque o `testar-telas.mjs`
so cobra o texto do CABECALHO, e o menu e do pe. Subiu para 12px, e para os
SEIS caberem numa linha nas 8 linguas os rotulos longos encurtaram:

| | antes | agora |
|---|---|---|
| pt | Por quem rezo | **Por quem** |
| en | Who I pray for · Where to pray | **Who for** · **Where** |
| fr | Comment faire · Pour qui je prie | **Comment** · **Pour qui** |
| it | Per chi prego · Dove pregare · Impostazioni | **Per chi** · **Dove** · **Opzioni** |
| de | Für wen ich bete · Einstellungen | **Für wen** · **Optionen** |
| ru | Как пользоваться · За кого молюсь · Где молиться | **Как** · **За кого** · **Где** |

Medido depois: **52px de menu nas 8 linguas**, uma linha, 1px mais que os 51px
de antes — e a letra subiu ao piso. As sete linguas aqui sao rascunho de IA como
as outras chaves de `menu_*`, e o `Opzioni`/`Optionen` esperam olho humano: sao
sinonimos de interface, nao mudanca de sentido.

### checar-menu.mjs — e os dois erros que eu cometi antes dela funcionar

Nova, no workflow. A pergunta que importa e a terceira: **rolado ate o fim de
cada painel, quem esta no ponto do dedo?** Feita por `elementFromPoint`, nunca
pelo atributo nem pelo `z-index` escrito no CSS — a licao da v60, quando o
`hidden` foi ao ar sem esconder nada e a minha checagem deu verde.

Com `--provar` ela devolve o menu ao `z-index: 61` que estava no ar, por fora e
sem tocar no arquivo, e exige vermelho. **Acusa 8 problemas** — ela sabe passar
e sabe reprovar.

1. **O primeiro bloco de edicoes nunca gravou o arquivo.** Fiz quatro trocas na
   memoria e nao escrevi; o bloco seguinte releu o arquivo do disco e as
   desfez caladas. Quem acusou foi a propria checagem nova, dizendo "rotulo a
   11px" e "o menu nao esta no ponto" — numeros que eu tinha acabado de
   "consertar". **Toda edicao em lote agora termina conferindo NO ARQUIVO**, com
   um `grep`, e nao na mensagem de ok do script.
2. **Eu medi a caixa do painel em vez da ultima linha de conteudo.** Ela acusou
   `folga −11px` nos tres paineis — mas a caixa termina no recheio do overlay, e
   e o recheio de baixo do painel que empurra o CONTEUDO para cima. A folga de
   verdade e de 78 a 94px. *Medir a coisa certa nao e medir com cuidado — e
   escolher a pergunta certa*, pela enesima vez.
3. **O toque que nao da para dar *e* o defeito.** Com o menu debaixo do painel o
   Playwright fica trinta segundos dizendo *"settingsOverlay intercepts pointer
   events"* e estoura — e uma checagem que morre no meio nao chega a dar
   veredito. Agora o toque e guardado num `try` e contado como falha.

**E a altura do menu e MEDIDA, nunca escrita a mao** (`--pe-menu`), porque os
paineis precisam dela para a ultima linha nao nascer escondida. Eu cai na
armadilha de sempre: a primeira volta rodou antes de a Cormorant Garamond
carregar, os rotulos ainda estavam em duas linhas, e ela gravou **63px num menu
que mede 51**. O conserto nao foi acrescentar um `document.fonts.ready` a uma
lista de eventos — foi um `ResizeObserver` no proprio menu, que acompanha a
altura de verdade venha a mudanca da letra, da tela que virou ou da lingua.

### O defeito da v65 que isto descobriu: TRES caixas no mesmo pe da tela

Ao rodar a `testar-instalar.mjs` — que eu **nao tinha rodado na v65** — ela
estourou. Medida contra a v65 para saber de quem era o defeito, e e dela:

> o convite de instalar aparece COM a tira do passo a passo na tela, e a tira
> fica **no ponto do botao "Como faco"**. O convite e inalcancavel. **Nas 8
> linguas**, e a v65 foi ao ar assim.

E a MESMA historia de 10/09, uma caixa depois. Naquele dia o aviso de
privacidade tapava o convite, e o conserto ficou escrito no proprio arquivo,
com a licao: *a pergunta certa e "ele ja respondeu?", e nao "esta na tela
agora?"*. Em 25/10 a v65 pos um TERCEIRO morador naquele pe — o passo a passo —
e ninguem estendeu aquela porta.

Agora e **uma conta so**, `aVezEDeOutro()`, que devolve o NOME de quem esta na
frente (privacidade · passo a passo) em vez de duas perguntas soltas que a
proxima caixa no pe vai esquecer de fazer. O convite espera a vez e volta a
tentar; quem reza nao perde nada.

**A checagem andou o caminho de quem usa, e ficou mais exigente.** Ela aceitava
o aviso e esperava o convite; agora responde o aviso, **cobra que o convite NAO
esteja na tela com o passo a passo** (que e o defeito da v65), dispensa o passo
a passo pelo "Pular" e so entao espera o convite. **Provado contra a v65: ela
acusa 6 das 8 linguas e reprova.**

E uma das linhas dela passaria pelo MOTIVO ERRADO: a que cobra que no
computador o convite nao apareca diria a verdade por causa do passo a passo, e
nao por ser um computador. Ela tambem dispensa o passo a passo agora. E a
armadilha de 01/09 (a checagem que nunca abria os Ajustes) e da v60 (a que dava
OK sem olhar nada).

A **trava-sincronia.mjs fica verde**: nada disto toca no modulo SYNC.

## A noite em que ele revisou tela a tela (25/10, v67)

Pus no canvas 20 FOTOS DO APP RODANDO — nao desenhos — e ele foi mandando uma
observacao por tela. Sete achados, e **cinco eram defeito de verdade.**

### 1. A primeira foto mostrava uma tela que ninguem ve

Ele: *"lingua nao precisa"*. O chip 🇧🇷 PT estava na foto. Medido: **sem
`?lang=` o botao tem altura 0** — ele nunca aparece no app. Apareceu porque eu
tirei a foto com `?lang=pt` no endereco, que e o que as CHECAGENS usam.

**Uma foto de revisao tirada pelo caminho das checagens nao e a tela dele.** As
20 foram refeitas sem `?lang=` e com navegador de iPhone — e so entao o convite
de instalar apareceu, porque num computador ele nao aparece de proposito.

### 2. O vao de 10px por onde passava o Kadish picado

Ele: *"a parte de baixo parece mal desenhada e com texto estranho"*. Medido:

| | |
|---|---|
| a barra do play | presa a `bottom: 62px`, **escrito a mao** |
| o menu | mede **52px** |
| entre os dois | **10px de vao**, e nele aparecia `translit` |

Era a transliteracao cortada ao meio, numa tira, entre a barra e o menu. Mesma
familia dos outros numeros absolutos deste arquivo. Virou
`bottom: var(--pe-menu)`, que e MEDIDO.

### 3. Duas contas para a repeticao, lado a lado na mesma linha

No Treino havia o botao redondo com "3×" **e** a fileira "sem repetir · 2× · 3×
· 5×" — e o redondo **ainda ciclava** quando tocado. O comentario do HTML dizia
que ele tinha sido *"aposentado"* na v65; nao tinha, ficou na tela. Saiu, e a
fileira passou a ocupar a linha inteira (o conteudo ficava centrado com **87px
de vazio de cada lado**).

### 4. "Por quem" levava a configuracao — e a foto estava certa

Ele: *"as imagens estao erradas, por quem veio a configuracao"*. A imagem
estava certa; **o app e que estava errado**, e a culpa era de uma promessa que
o layout nao tinha como cumprir: a v65 abria o painel inteiro e rolava ate a
Dedicacao com `scrollIntoView`, mas **a Dedicacao e a ULTIMA secao e e curta** —
nao ha conteudo abaixo dela para empurra-la ao alto, entao o painel rolava ate
o maximo e deixava a velocidade, o Som e as Camadas inteiras a vista.

Agora a porta mostra o que o nome dela diz: o MESMO painel e o MESMO editor,
com os outros blocos fora da tela (`mostrarSoDedicacao`). Nao e tela nova —
seriam duas contas para o mesmo cadastro, que foi o que a v65 evitou com razao.
A conta de "que filho pertence a que bloco" SEGUE os titulos
(`.settings-eyebrow`) em vez de embrulhar tudo em `<div>` novos: assim um
assunto novo entra sozinho.

### 5. Os destinos do menu deixaram de ser pop-ups

Ele: *"o que e nao deve ser popup. deve ser direto na tela, alias tudo deve ser
assim"*, e antes disso *"o como usar deve ocupar a tela inteira"*.

E a forma certa para o que o menu virou na v66. **Um menu de abas leva a uma
TELA**; uma caixa flutuante por cima da reza diz "isto e um aviso, feche e
volte". Sairam o fundo escuro, a borda de cartao e a sombra; o papel e o mesmo
da reza; o × passou a ser FIXO no canto (era ele que rolava para -628px).

**O passo a passo ocupa tudo MENOS AS DUAS BARRAS, e isso nao e meia medida:**
ele ACENDE o controle de verdade — pedido dele em 25/10, *"onde ele ja
configura"* — e os controles moram no cabecalho e na barra de baixo. Tapa-los
seria explicar um botao escondendo-o. As duas medidas sao medidas (`--topo` e
`--pe-tela`), nunca numeros escritos a mao.

### 6. O aviso de privacidade com a medida do meio de uma virada de tela

A `testar-dedicatoria` ficou vermelha dizendo que o aviso tapava o botao
Treino. Medido: virando o telefone para deitado e de volta, ele ficava com
`bottom: 96px` quando o certo eram 158. **O `resize` dispara ANTES de a tela
assentar**, a conta era feita com a medida do meio da virada, e nada remedia
depois.

E o conserto mostrou outra coisa: eu ja tinha posto o `--pe-tela` em CSS, e
**o CSS estava certo o tempo todo** — quem mentia era o `style.bottom` em linha
que o JS ainda escrevia por cima. Estilo em linha ganha de qualquer regra. Hoje
o aviso, o convite de instalar e o passo a passo leem o `--pe-tela`, e as suas
funcoes JS passaram a TIRAR o estilo em linha em vez de escrever um.

**O `--pe-menu`, o `--pe-tela` e o `--topo` sao escritos por um `ResizeObserver`
que olha o menu, a barra E o cabecalho.** Tem de ser os tres: a barra cresce ao
entrar no Treino (o pe vai de 146px para 183px), e olhando so o menu o aviso
voltaria a cair em cima do texto.

### 7. Os textos que ele mandou mudar

- **O passo do TEXTO** passou a dizer o que ele ditou: da para ficar so com a
  transliteracao, com o hebraico junto, com a traducao junto ou com os tres, e
  **a palavra acende conforme o audio anda**.
- **O passo do POR QUEM** explica o que fazer e o que e o yahrzeit. A mesma
  explicacao entrou na PROPRIA tela "Por quem" (`dedication_ajuda`, nas 8), que
  sem ela era uma pagina quase vazia com um botao tracejado.
- **O ultimo passo virou convite**: "Vamos dizer o Kadish" no lugar de
  "Pronto." — ele achou o texto *"meio perdido"* e disse que *"pode ser um
  convite ao app"*. O botao ja dizia "Dizer o Kadish"; o titulo passou a
  concordar com ele.
- **O numero saiu da frase de abertura.** Ela dizia "sao sete telas" e o
  contador dizia "1 / 8". Nao corrigi o numero: **tirei-o**, porque um numero
  escrito em prosa ao lado de um contador sao duas contas para a mesma coisa.

**Quinze checagens verdes**, a `trava-sincronia` entre elas, e o `--provar` do
`checar-menu` acusando 8. Nada disto toca no modulo SYNC.

## Os cinco achados da revisao tela a tela (25/10, v68)

Ele continuou mandando uma observacao por tela. **Cinco defeitos, e os cinco
eram reais.**

### 1. O "Em memoria de" estava do lado dos CONTROLES

Ele: *"em memoria de tem que estar ja no fundo mais escuro em todas as telas
(fazendo parte do kadish)"*.

O "fundo mais escuro" que ele via **nao era uma cor** — era o tingimento quente
em degrade do `body` aparecendo abaixo da barra de cima, que o apaga com
`backdrop-filter: blur(14px)`. E a dedicatoria pintava um fundo opaco proprio,
entao ficava do lado claro, o dos controles, mesmo sendo — por decisao dele na
v65 — o COMECO do Kadish.

E o defeito estava escrito numa linha que prometia o contrario:

```css
/* dali para baixo e o Kadish: o papel muda */
.topbar #fioDoKadish, .topbar .dedicatoria-fixa { background: var(--bg); }
```

O papel nao mudava, porque `--bg` era a mesma cor do corpo. Agora existe o
**`--bg-leitura`** nos quatro temas: o alto fica no `--bg`, e tudo o que e reza
— a dedicatoria inclusive — fica no `--bg-leitura`. A fronteira passou a ser
onde o fio curto ja estava. **Quem vem depois ganha**, pela enesima vez: a regra
que desfazia estava no fim do arquivo.

### 2. O play era um OVAL de 22px de largura

Ele: *"esses 2 botoes parecem espremidos"*. Medido: o play tinha **52px de
altura e 22 de largura** e o voltar-ao-inicio **36 por 16** — dois ovais onde o
CSS pedia dois circulos. A fileira pede 412px numa de 361, e sem ninguem dizer
quem cede, o navegador espremeu justamente os dois que sao o coracao dela.

Agora o play e o `.icon-btn` sao `flex: 0 0 auto`. E o que cede e a fileira das
velocidades — mas ela **nao cabe de jeito nenhum** num telefone estreito:
medido num iPhone SE, sobram **116px** para uma fileira que precisa de **164**,
e a letra dali ja esta em 10px, **abaixo do piso de 12px do projeto**. Entao
ela desce para uma linha propria ate 440px de tela (a 430 os cinco ainda cabem
ao lado do resto), que e o mesmo formato que o Treino usa para a repeticao
desde a v65.

**E a primeira tentativa deixou o MUDO sozinho na segunda linha**, debaixo do
play: deixando o navegador quebrar onde quisesse, quem sobra e o ultimo da
fila. Quem desce tem de ser escolhido.

### 3. "Por quem" nao mostrava os dados

Ele: *"menu por quem esta faltando dados... data falecimento, etc"*. A tela
mostrava o titulo e um botao tracejado; o nome, o pai, a mae, a data do
falecimento e os lembretes ficavam **um toque atras dele**. Com a lista vazia
nao ha segunda coisa a fazer ali, entao esse toque nao decide nada — so atrasa.
Agora, vazia, a porta abre direto nos campos; com gente cadastrada a lista
fica, porque ai ha escolha.

### 4. O passo a passo passou a seguir a tela que ELE desenhou

Ele: *"o passo 1 de 8 do como usar ficou ruim, nao seria melhor seguir as telas
ja feitas?"* — e era melhor. A diferenca nao e gosto: o miolo fica **centrado**
(o meu empilhava tudo no alto e deixava meia tela vazia), o "Pular" sobe para o
canto e para de competir com o botao que leva adiante, e o botao ocupa a
largura toda. Na abertura entra o nome do app acima do titulo, e so nela.

### 5. O cadastro virou tela, e isso quebrou a checagem com razao

Levando o cadastro a tela inteira eu o deixei em `z-index: 500` — **por cima do
menu**. A `checar-menu` ficou vermelha, e estava certa: dali nao havia caminho
de volta ao Kadish, que e exatamente o defeito que ela nasceu para pegar. Foi
para 310 (acima dos paineis, abaixo do menu). *Uma tela de cadastro nao e um
aviso modal; e mais uma tela, e toda tela deste app mantem a fileira do pe.*

E ela achou um segundo, mais fino: **o item aceso apagava**. O `abrirCadastro`
fecha o painel de Ajustes para abrir o cadastro, e o observador concluia "nao ha
nada aberto" e acendia o Kadish — o menu dizia que voce estava na reza enquanto
voce preenchia um nome. O observador passou a olhar os **tres** paineis.

### O canvas virou uma SEQUENCIA

Ele: *"coloque as telas arrumadas numa sequencia como o passo a passo para
ajudar na checagem"*. As 21 fotos estao agora numeradas na ordem em que a
pessoa encontra cada tela — do aviso de privacidade ao convite de instalar — e
as fotos avulsas da rodada anterior sairam. Os desenhos de 25/10 continuam
embaixo.

**Catorze checagens verdes**, a `trava-sincronia` entre elas, e o `--provar` do
`checar-menu` acusando 8.

## A faixa que a foto dele pegou, e o Treino que eu descrevi errado (26/10, v69)

Duas coisas numa versao so, as duas achadas por ele olhando a tela.

### 1. "so uma linha esta ok" — a dedicatoria num tom proprio

Ele mandou um recorte da faixa do "Em memoria de". Medido nos pixels da propria
tela, na coluna da esquerda, longe do texto:

| onde | cor |
|---|---|
| o alto (controles) | `rgb(244,237,224)` |
| a faixa do "Em memoria de" | `rgb(237,226,207)` |
| o Kadish, abaixo do fio | `rgb(232,220,198)` |

**Tres tons, e nao dois.** A v68 pos a dedicatoria no `--bg-leitura` — e isso
estava certo —, mas o `body` tinha o `--bg-leitura` **MAIS dois degrades quentes
por cima**, e a dedicatoria pintava a variavel **chapada**. Mesma cor escrita,
duas cores na tela: e "duas contas para a mesma pergunta" na forma de COR. O
degrade variava de 232 a 237 ao longo da pagina e a dedicatoria pintava
justamente o extremo mais claro — a faixa aparecia exatamente na emenda, que e
onde o olho compara.

**O conserto e assar o degrade dentro da cor.** Cada tema passou a ter como
`--bg-leitura` o tom que o degrade ja produzia no alto da leitura, e o `body`
ficou sem `background-image`. Entao a dedicatoria e o Kadish sao o mesmo pixel
**por construcao**, e nao por sorte:

| tema | era | e |
|---|---|---|
| pergaminho | `#ede2cf` + degrade | **`#e8dcc6`** |
| claro | `#f7f5f0` + degrade | **`#f2eee5`** |
| escuro | `#221c15` + degrade | **`#2c241a`** (ali o degrade CLAREAVA) |
| alto contraste | `#ffffff` + degrade | **`#ffffff`**, e agora e verdade |

**O quarto e um segundo achado.** O tema de Alto contraste promete por escrito,
no proprio CSS, *"no tema de contraste o branco e o ponto: nao se tinge a
leitura"* — e o degrade o tingia para `#f9f7f3`. Mais uma linha que dizia o
contrario do que fazia, irma da `.topbar #fioDoKadish` da v68.

Contraste conferido antes de escolher o tom: o texto principal fica em
**11,78:1** e o secundario em **7,61:1** sobre o `#e8dcc6`.

**A checagem entrou na `testar-dedicatoria.mjs`**, e a pergunta e no PIXEL DA
FOTO, nunca na variavel do CSS — a variavel estava certa o tempo todo; foi o
degrade por cima dela que mentiu. Com `--provar` ela devolve o degrade ao `body`
por fora, sem tocar no arquivo, e **acusa 4** (um por tema).

**E ela cometeu o erro de sempre antes de funcionar.** Eu escolhi os pontos de
amostra no olho, e dois caiam onde nao deviam: um dentro da **barra do play**
(que pinta `--bg-elevated`) e outro nos **28px de sombra** `0 -4px 24px` dela —
ela acusou tres temas que estavam certos. Agora cada ponto so vale se o
`elementFromPoint` disser que ali esta mesmo o fundo da leitura, e a checagem
reprova se sobrarem menos de 4 pontos: **uma medida que nao conseguiu medir nada
nao esta verde, esta cega.**

### 1b. TRES fios iguais empilhados, e nenhum dia os pos juntos

Ele, no mesmo recorte: *"so uma linha esta ok"*. A frase admitia duas leituras —
"esta bom assim" e "so UMA linha e que esta certa" —, e as duas dao o mesmo
resultado na tela, entao nao houve o que adivinhar: **medir quantas linhas ha.**
Medido nos pixels de uma foto de iPhone em pe, entre o alto e o primeiro verso
havia TRES riscos do mesmo desenho (um gradiente de latao que desbota nas
pontas), empilhados em 60px:

| | largura | opacidade | de quando |
|---|---|---|---|
| `#fioDoKadish` | 38% | .5 | v65 |
| `.dedicatoria-fixa::after` | 46% | .6 | v48 |
| `.verse:first-child .vm-line` | 55% | .6 | do comeco do app |

Cada um entrou por um motivo bom e num dia diferente, e **ninguem nunca os viu
juntos** — o de 09/09 ate temia esse par, mas so no telefone DEITADO, e ele
acontecia em pe. E a familia de sempre, agora em forma de ornamento: tres contas
para a mesma fronteira.

**Ficou o `.vm-line`**, e a razao nao e gosto: e o unico que existe SEMPRE. No
Treino a dedicatoria some; deitada ela muda de lugar; sem ninguem cadastrado ela
vira convite — em todos esses estados o `.vm-line` continua abrindo o primeiro
verso. Manter qualquer um dos outros exigiria uma classe nova dizendo quando
esconder quem.

**E os dois podiam sair porque a FRONTEIRA nao depende mais deles.** Desde a v68
o alto e o `--bg` e a reza e o `--bg-leitura`, e com o degrade fora o passo de
cor e nitido e esta exatamente onde o fio estava. Em 09/09, quando o fio foi
inventado, nao havia cor nenhuma ali: era ele ou uma regua de canto a canto.

Medido depois: **o primeiro verso subiu 15px** — 15px de Kadish que os tres
riscos estavam cobrando.

### 2. "o treino e a repeticao e nao a pausa a cada frase, nao?"

Ele perguntou olhando a tela 6 do passo a passo. Estava certo, e eu tinha
escrito a metade errada **nas 8 linguas**.

O texto dizia: *"O audio passa a parar no fim de cada frase e esperar em
silencio"*. Medido tocando de verdade, no chabad_derabanan:

```
ao entrar no Treino: {"repeatN":3,"velocidade":0.75}
 5.1s  rebobinou 3.82 -> 0.21      <- a 2a vez da frase 1
 6.0s  ficou parado 867ms
10.9s  rebobinou 3.81 -> 0.21      <- a 3a vez
11.8s  ficou parado 861ms
17.6s  ficou parado 862ms          <- e SEGUE para a frase 2
20.8s  rebobinou 6.65 -> 4.41
```

Duas coisas erradas no meu texto: ele **nao dizia que a frase toca tres vezes**,
que e a primeira coisa que se ouve; e **"esperar em silencio" sugere que ele
espera por voce**, e ele nao espera — respira ~865ms e continua. Isso esta
escrito no proprio codigo com as palavras dele, de 26/08: *"a ideia e que o modo
teste continue enquanto nao for interrompido… quem esta rezando de pe, no
minyan, com o sidur na mao, nao tem dedo sobrando"*.

O texto novo, nas 8: *"Cada frase toca tres vezes, mais devagar, com uma
respiracao entre elas — e ali que a sua voz entra. Ele segue sozinho; o ✕ volta
para a reza."* As 7 linguas alem do portugues sao rascunho de IA, como as outras
chaves de `p_*`, e esperam olho humano.

**A licao:** o passo a passo ACENDE o controle de verdade justamente para nao
envelhecer calado — mas a TIRA que explica o controle e texto, e texto envelhece
igual. Antes de escrever o que um botao faz, **tocar nele e medir**.

A `trava-sincronia.mjs` fica verde: nada disto toca no modulo SYNC.

### 3. "nao entendi, me pergunte" — e os dois controles viraram um

Eu tinha escrito a ele, no fim da v69, que havia **dois controles para "o que
aparece na tela"** e que simplificar era decisao dele. Ele respondeu: *"nao
entendi, me pergunte"*.

**Entao a primeira coisa foi MEDIR para poder explicar**, em vez de descrever de
memoria. Num iPhone, pelo caminho de quem usa:

| | hebraico | transliteracao | traducao |
|---|---|---|---|
| como o app abre (rezando) | oculto | **na tela** | oculto |
| acendi "Hebraico" e "Traducao" nos botoes do alto | **na tela** | **na tela** | **na tela** |
| apertei **Treino**, sem mexer em mais nada | oculto | **na tela** | oculto |

Era isto: **o que ele escolhia no alto era desfeito ao entrar no Treino**, porque
la dentro mandava uma linha escondida nos Ajustes ("No Modo Treino mostrar").
Nao estava quebrado — o Treino limpo foi pedido dele em 27/08 — mas eram dois
lugares decidindo a mesma coisa, e quem mexia no de cima nao entendia por que o
Treino ignorava.

**A pratica que funcionou, e e a de 09/09:** quando ele diz "nao entendi", a
resposta util nao e um paragrafo — e a MEDIDA na tela dele, com as opcoes lado a
lado. Ele decidiu numa mensagem.

**A escolha dele:** o Treino **continua entrando limpo** (so a transliteracao), e
dali em diante quem manda sao **os mesmos tres filtros do alto**, que passaram a
funcionar dentro do Treino. A linha dos Ajustes saiu, com as suas 4 chaves nas 8
linguas e as suas regras de CSS.

Tres decisoes de codigo que valem registro:

1. **Quem poe o Treino limpo e o `aplicarCamada`** — a mesma porta dos filtros e
   do ⚙, nunca um CSS paralelo. Era justamente o CSS paralelo
   (`body.modo-treino.treino-*`) que fazia a segunda conta.
2. **O que a reza tinha volta ao sair** (`camadasDaReza`). A escolha do Treino e
   do Treino, igual a velocidade e a repeticao, que ja se desfaziam assim.
3. **Dentro do Treino nada e gravado no aparelho** (`guardarCamadas`). Sem isso,
   fechar o app treinando levaria a reza de amanha para a tela do treino de
   hoje. As duas variaveis moram no alto do script, junto do `CAMADAS` — a
   armadilha do TDZ que este arquivo ja pagou tres vezes.

Medido depois, pelo caminho de quem usa: a reza abre so com a transliteracao ·
acendo heb e traducao, as tres na tela · aperto Treino, **volta a so a
transliteracao** · toco no filtro do Hebraico **ali dentro** e ele acende · o
aparelho **nao gravou** o treino · saio e a reza **volta com as tres**. Nenhum
erro de console.

**A checagem mudou de PORTA, e nao de exigencia.** As quatro linhas do
`testar-treino.mjs` chamavam `aplicarCamadasDoTreino(...)` por dentro; agora
tocam nos filtros, como a pessoa, e sao **seis** perguntas: entra limpo · o
filtro do hebraico funciona la · o da traducao tambem · as tres telas sao
diferentes · **sair devolve a tela que a REZA tinha** (antes so se cobrava "nao
vazou") · e **o Treino nao fica guardado**. **Provado que sabe reprovar:**
tirando o conserto de proposito ela acusa 3.

### 4. E o AVISO ainda dizia a frase errada — a foto pegou

Refazendo as 21 fotos, a do Treino mostrou o toast:

> *"Modo Treino · velocidade 0.75× · repeticao 3× · **pausa apos cada verso**"*

E a mesma frase que ele tinha acabado de corrigir no passo a passo, viva num
segundo lugar. A velocidade e a repeticao sao LIDAS do estado e sao verdade; a
ultima clausula era texto fixo, e era a metade errada. **Saiu das 8** — o que
muda ao entrar no Treino e a velocidade e a repeticao, e e isso que o aviso diz
agora.

E a lição exata de 27/08, quando ESTE MESMO aviso dizia "repeticao 2×" nos dois
dias em que a repeticao estava desligada. Naquele dia o conserto foi fazer os
numeros virem do estado; a frase que sobrou ao lado deles ficou fixa, e ninguem
a leu de novo por dois meses.

**E ao procurar por ela apareceu texto morto:** as chaves `treino_active` e
`treino_active_palavra`, **16 frases nas 8 linguas**, as duas dizendo "pausa
apos cada verso". O elemento que as mostrava (`#treinoTexto`) saiu junto com a
faixa do Treino em **27/08** — e o comentario ao lado delas jurava que elas
*"continuam nas 8 linguas e sao usadas por ele"*. Nunca chegaram a tela desde
entao. Sairam, com o comentario corrigido.

**Por que isso importa, e nao e arrumacao:** uma frase guardada que ninguem
mostra nao incomoda ninguem — ate o dia em que alguem a procura, acha, e acredita
nela. E a lição de 10/09 escrita ao contrario: *uma afirmacao falsa deixada no
codigo e pior que codigo inutil*. E o `testar-linguas.mjs` nao podia pegar: ele
pergunta se toda chave DA TELA existe nas 8 tabelas, nunca o contrario.

**A pergunta que fica, e nao foi feita:** nao ha checagem que ache chave de
texto que nenhuma tela usa. Nao inventei uma nesta rodada — ela precisa saber
distinguir texto morto de texto montado em codigo (como o `TXT()` faz), e isso
e desenho, nao conserto.

## As tres do primeiro uso de verdade (26/10, v70)

A v69 foi ao ar e ele usou o app. Mandou tres coisas, e **as tres eram defeito**.

### 1. "O Kadish" era o nome de DUAS coisas

Ele: *"quando clico no menu Kadish ja deve entrar no kadish, esta entrando na
tela kadish, a oracao que dizemos a milenios…"*.

Medido: o item `mpRezar` **leva** a reza, certinho. O que estava errado era o
NOME: a tela que apenas EXPLICA a reza — aberta pelo item "O que e?" — tinha
como titulo grande, no alto, **"O Kadish"**. O mesmo nome do item que leva a
reza. Quem le o titulo conclui que chegou ao lugar errado, e tem razao.

A regra para isto e dele, de 10/09: *"abrir pop ups so com o conteudo relevante
ao menu e com TITULO IGUAL AO DO MENU"*. O titulo passou a ser `learn_oque`
("O que e o Kadish?"), que ja existia nas 8 desde a v51 — **zero texto novo**.
Deu para fazer sem segunda conta porque desde a v65 **nao ha mais o botao ℹ do
alto**: a unica porta para aquela tela e o item do menu.

### 2. "Salvar" numa tela onde nao se digitou nada

Ele: *"quando clico no menu para quem, nao deve ter a opcao pular / salvar se
nao digitei nada"*. Medido com ninguem cadastrado: os dois botoes estavam la, e
o "Salvar" gravaria uma pessoa sem nome.

E **"Pular" e pior que inutil**: e palavra de passo a passo — faz sentido para
quem foi POSTO numa pergunta, nao para quem escolheu "Por quem" no menu.

Agora a fileira so aparece quando ha texto em algum campo
(`pintarAcoesDoCadastro`), e some de novo se ele apagar. Um ouvinte so, no
painel inteiro, para que um campo novo entre sozinho na conta. Some por CLASSE,
nunca pelo atributo `hidden` — a licao da v59.

**Fica para ele decidir:** com os botoes escondidos aparece o link *"Depois, no
menu ⚙"*, e **nao ha mais ⚙** desde a v65 — hoje aquilo e o item "Ajustes" do
menu do pe. E texto da tela em 8 linguas; nao o reescrevi sozinho.

### 3. O × era uma segunda saida para a mesma tela

Ele: *"ja no menu onde rezar nao precisa sair da pagina clicando no X em cima a
direita"*. Medido naquela tela: o × em **x=351 y=10** E a fileira do pe inteira,
com "O Kadish" respondendo ao dedo. Duas saidas.

E a mesma conta de 25/10, quando cinco × foram recusados por serem *"cinco
contas para a mesma pergunta"* — ficou faltando tirar os dois que restavam. Os
dois sairam (`infoClose` e `settingsClose`), **com os seus ouvintes**: deixa-los
apontando para um id que nao existe mais daria `Cannot read properties of null`
e a excecao derrubaria o resto do script — o `temState` de 30/08 na letra. O CSS
do × fica, com o porque escrito: devolver um e repor uma linha de HTML.

### E a checagem nova achou DOIS defeitos que ele nao tinha visto

A pergunta antiga era *"fechando pelo × o aceso volta ao Kadish"*. Sem o ×, a
tentacao era fechar pelo proprio item da casa — e **a pergunta se responderia
sozinha**. Entao ela mudou para o que um menu existe para fazer: **ir de um
destino DIRETO para outro**, e cobrar que o aceso acompanhe. Mais a pergunta
nova: **nao ha × em tela nenhuma**.

1. **Ajustes → Onde rezar deixava o painel de Ajustes ABERTO por baixo.** Nao se
   via (os dois ocupam a tela inteira desde a v67), mas era estado que sobra.
   Agora todo destino passa por `fecharOsPaineis()` — uma conta so, que o
   `voltarAoKadish()` tambem usa.
2. **E o conserto disso expos outro:** o "Onde rezar" so mostrava a tela DEPOIS
   do `await fetch` do `aprender.json`. Num telefone lento, tocar nele nao fazia
   nada visivel ate a rede responder — e, entre fechar o painel anterior e abrir
   este, havia um instante com NADA aberto: o observador concluia "voltei ao
   Kadish" e apagava o item aceso. **A tela passou a abrir primeiro e a encher
   depois.** Nao foi preciso flag nenhuma para tapar o vao: nao ha vao.

**E eu repeti o meu proprio erro da v66 ao escrever a checagem:** os toques
novos iam sem `try`, e com o `--provar` (que poe o menu debaixo dos paineis) o
Playwright estourava com *"settingsOverlay intercepts pointer events"* antes de
dar veredito. *O toque que nao da para dar E o defeito* — esta escrito acima,
de 25/10, e eu nao o li. Agora e guardado e contado como falha.
O `--provar` acusa **12** onde acusava 8.

### 4. E a placa apontando para uma porta fechada

Ao esconder os botoes eu achei, e nao mexi, porque e texto da tela e texto da
tela e dele: no pe do cadastro havia o link *"Depois, no menu ⚙"*. **O ⚙ saiu
do alto na v65** — hoje aquilo e o "Ajustes" do menu do pe. A frase mandava
procurar um botao que nao existe mais, **nas 8 linguas**.

Escrevi isso a ele em uma linha e ele respondeu *"Nao entendi"* duas vezes. A
terceira resposta foi uma FOTO da propria tela com dois circulos — a frase, e o
"Ajustes" la embaixo — e ele decidiu na mesma mensagem: **"Apaga"**.

*E a pratica de 09/09 outra vez, e desta vez eu demorei duas mensagens a
lembra-la: quando ele diz que nao entendeu, a resposta util nao e um paragrafo
melhor — e a tela dele com o dedo apontando.*

E o link nao era so texto velho: tocar nele fazia **exatamente** o que o botao
"Pular" ao lado dele faz — `classList.remove('show')`, a mesma linha. Eram
**duas contas para a mesma pergunta** a dois centimetros uma da outra, e a
mesma razao que tirou os dois `×` nesta mesma versao. Sairam o HTML, o CSS, o
ouvinte (deixa-lo apontando para um id que nao existe mais derruba o resto do
script — o `temState` de 30/08) e **as 8 chaves `setup_skip_link`**. O
`testar-linguas.mjs` foi de 88 para **87 chaves na tela**.


## "Que entre o kadish direto" (26/10, v71)

Ele usou a v70 no iPhone e mandou a foto: o passo a passo na tela, o contador
"1 / 8", o "Pular" no canto. *"Quando clico no kadish abre essa pagina e devo
clicar no fechar para ver o kadish, fazer com que nao apareca mais esta tela,
que entre o kadish direto"*.

**Eram DUAS coisas, e a segunda e que explicava o "devo clicar no fechar".**

### 1. O passo a passo nao abre mais sozinho — e e uma regra velha voltando

Ele se abria 1,8s depois de carregar, na primeira vez, e isso foi pedido dele
em 25/10 (*"o ideal seria um passo a passo onde ele ja configura"*). Ele mudou
de ideia vendo-o em uso, e a decisao e dele.

**E ela devolve o app a uma regra que ja estava escrita aqui**, por decisao
dele de 02/09, sobre perguntar a lingua na entrada: *"quem abre este app pode
ter enterrado o pai ontem, e no minyan nao ha tempo de preencher formulario"* —
por isso o app abre DIRETO no Kadish. O passo a passo era a excecao que eu
tinha aberto nessa regra, e ele a fechou. **Continua inteiro, a um toque, no
"Como usar" do menu do pe.**

### 2. O caminho de saida que nao gravava nada — e por isso ele voltava SEMPRE

Esta e a metade que fazia dele uma queixa diaria, e nao um incomodo de uma vez:

```
fecharOsPaineis()  -> settingsOverlay · infoOverlay · setupModal
                      ... e NAO o passo a passo
fecharPassos()     -> o unico que gravava a marca "ja viu"
```

Tocar em **"O Kadish"** com o passo a passo aberto fechava os paineis e deixava
a tira e o cartao na tela — **sem caminho de volta a nao ser o "Pular"**, que e
exatamente o que ele descreveu. E como a marca so era gravada pelo `fecharPassos`,
quem saisse pelo menu **nunca** ficava marcado como tendo visto: na abertura
seguinte o passo a passo voltava. Para sempre.

E a familia de 25/10 outra vez — *cinco × seriam cinco contas para a mesma
pergunta* —, agora pelo avesso: havia UMA conta para "fechar o que esta aberto"
e **o passo a passo nao estava nela**. Agora esta: `fecharOsPaineis()` o fecha
junto com os paineis, que e o que o menu existe para fazer.

### A marca saiu, porque ninguem mais a lia

Sem abertura automatica, `MARCA_PASSOS` (`tefila_passos_1025`) deixou de ter
leitor. Uma chave guardada que ninguem le e a licao da v69 escrita de novo:
*nao incomoda ninguem ate o dia em que alguem a acha e acredita nela*. Sairam a
constante e a escrita.

**E ela tinha um segundo leitor, que precisou mudar de pergunta.** O convite de
instalar esperava a vez perguntando ao `localStorage` *"ele ja viu o passo a
passo?"* em vez de *"esta na tela?"* — e isso estava CERTO enquanto o passo a
passo abria sozinho, porque entre carregar e ele abrir havia um vao por onde o
convite passava (a licao de 10/09). **Sem abertura automatica nao ha vao**, e a
pergunta certa passou a ser a direta: `body.classList.contains('em-passos')`.

### As checagens: uma pergunta nova que sabe reprovar, e uma que ia ficar cega

- **`checar-menu.mjs`** ganhou o bloco 4b, com as tres perguntas do caminho de
  quem usa: **aparelho novo entra direto no Kadish** · o "Como usar" abre o
  passo a passo · **tocar em "O Kadish" o fecha**. Provado plantando os dois
  defeitos de volta por fora: ela acusa **2**.
- **`testar-instalar.mjs`** tinha uma linha que ia ficar **cega**: ela cobrava
  "com o passo a passo na tela o convite nao pode estar la" contando que ele
  abrisse sozinho. Sem isso, a pergunta nunca mais poderia ficar vermelha — e
  *uma checagem que so sabe passar nao mede nada*, que e o vigia de 13/09 ao
  contrario. Agora ela **abre o passo a passo pela porta da frente** (o item do
  menu), cobra que o convite nao esteja la, e **sai por "O Kadish"** — que e o
  caminho que ele relatou quebrado.
- O `abrir()` do `checar-menu` arrancava a tira do passo a passo do DOM e
  escrevia a marca. Duas linhas mortas; sairam.

### E a checagem mudada achou um defeito de verdade, nas 8 linguas

Assim que a `testar-instalar.mjs` passou a abrir o passo a passo pela porta da
frente, ela ficou **VERMELHA nas 8**: *"o convite aparece COM o passo a passo
na tela — os dois moram no mesmo pe"*.

E era verdade, e e novo. O convite perguntava *"a vez e de quem?"* **so antes
de aparecer**, e isso bastava enquanto o passo a passo abria sozinho — ele
sempre vinha primeiro. Com ele abrindo por um toque, **a ordem inverteu**: o
convite ja pode estar na tela quando o passo a passo chega por cima. Os dois
moram no pe da tela, e quem chega por cima deixa o de baixo inalcancavel — e a
terceira vez que esta mesma medida aparece neste arquivo (10/09, 25/10, hoje).

O conserto nao e uma segunda conta: e a **mesma** `aVezEDeOutro()`, feita
tambem DEPOIS, por um `MutationObserver` na classe do `body`. Se a vez passou a
ser de outro, o convite sai da tela e volta a tentar daqui a 2s — que e o que
ele ja fazia quando a vez era de outro desde o comeco.

*A licao: quando se tira um mecanismo que garantia uma ORDEM, as guardas
escritas confiando naquela ordem passam a mentir — e nenhuma delas diz isso em
voz alta. Esta so apareceu porque a checagem passou a andar o caminho de quem
usa.*

A `trava-sincronia.mjs` fica verde: nada disto toca no modulo SYNC.


## Nunca

- git push --force
- alterar checar.mjs/checar-ritos.mjs para silenciar um vermelho
- deixar o ChatGPT (ou qualquer modelo) escrever direto no glossario.json
- deixar o Whisper (ou qualquer modelo) escrever nos sync/*.json ou nas âncoras
- afrouxar o prompt da revisão cega para produzir mais apontamentos
- gravar arquivos de texto em UTF-16 (foi um `echo >>` do PowerShell em UTF-16
  no .gitignore que quebrou o repositório uma vez — todo texto em UTF-8)

## O que ele autorizou em 01/09, e o que entrou (v24)

Quatro coisas numa versão só. Nenhuma toca no módulo SYNC nem em número de
tempo — a `trava-sincronia.mjs` fica verde, e a regra 0 continua de pé.

1. **O `testar-telas.mjs` passou a medir também o Modo Treino**, e achou o
   defeito que ele já estava vendo: no iPhone deitado o treino mostra a faixa
   `.prayer-meta` ("Kadish do Enlutado · recitado em pé"), que a reza esconde em
   toda tela desde 27/08. São 34px de 375, e a sobra para o Kadish caía de 61%
   para **52%** — abaixo do piso de 60% do projeto. Mais um **caminho que
   nenhuma checagem visitava**: a checagem abria o app e media, sem nunca
   apertar o botão do Treino.
   O conserto é uma linha de CSS dentro do `@media (max-height:460px) and
   (orientation:landscape)`, ao lado do que já sai ali (o cartão "Por que
   dizemos o Kadish?", os pictogramas, o sufixo do tipo). Não se perde
   informação: o nome do Kadish está nas fitas do alto, "recitado em pé" está no
   painel da ℹ, e de pé no mesmo aparelho a faixa volta. Medido depois: os dois
   modos dão **61%** no iPhone SE deitado e **72%** no iPhone 15 deitado — os
   dois modos idênticos, que é como tem de ser.

2. **Os botões das camadas desenham o que fazem.** Ele perguntou como explicar,
   ao entrar no app, que dá para mostrar, destacar ou ocultar hebraico, tradução
   e transliteração. A explicação mais curta é nenhuma palavra: em
   `Ocultar | Normal | Destaque`, o "Ocultar" vem esmaecido e riscado e o
   "Destaque" vem maior e em latão. Zero pixel novo na barra, zero palavra nova,
   **zero língua nova** — não há o que traduzir num desenho, então a regra 6 nem
   entra. O seletor é `.seg-control[data-layer]`: tema, tamanho, tradição,
   língua e som continuam iguais.

3. **A dica subiu para junto das três linhas.** Medido num iPhone SE, o painel
   punha as camadas a 887px e a dica a 1242px — duas telas de rolagem depois de
   onde se decide, e depois do cartão de Yahrzeit. Agora ela vem imediatamente
   antes da linha do Hebraico. É o **mesmo texto e a mesma chave**
   (`settings_hint`), que já existia nas 8 línguas; nada foi reescrito.

4. **"Explicações entre versos" saiu do ⚙.** Medido antes de tirar: **0 dos 161
   versos** dos 8 Kadishim tem `tip` ou `communityResponds`. A chave não escondia
   nada — era uma linha do painel que não mudava um pixel da tela, em qualquer
   posição. Saíram junto o `applyExplanations`, o `tefila_explanations` do
   localStorage e as chaves `explanations_*` das 8 tabelas (o
   `testar-linguas.mjs` foi de 61 para **58 chaves na tela**). O desenho do
   `.tip` e do `.community-respond` FICA no CSS, agora sem interruptor: no dia em
   que houver uma explicação nos dados, ela aparece por existir. O painel encolheu
   de 1.460px para 1.354px.

**Uma nota sobre o `checar-plataformas.mjs` neste ambiente:** ele reprova de vez
em quando com `ERR_CERT_AUTHORITY_INVALID` no perfil "iPad no pior dia". Não é o
app: é o `fonts.googleapis.com` falhando o TLS no proxy do contêiner remoto. A
checagem cobra "nenhum erro de console" e conta esse também. Se aparecer, rodar
de novo; se passar a aparecer sempre, o conserto é ensinar a checagem a ignorar
falha de rede EXTERNA — nunca a ignorar erro de console.

## "Em memória de (clique aqui para incluir)" (01/09, v25)

Ele: *"o que acha em memória de (clique aqui para incluir) bem discreto"*, e
depois, nas mesmas palavras: *"acompanha o texto do kadish enquanto ele desce"*
e *"é permanente; se preencher ótimo, se não permanece"*.

**O convite já existia e ninguém o via.** Era uma caixa tracejada no FIM do
texto — "✦ dedicar este Kadish a alguém" — escrita com a intenção certa (ficar
fora do caminho de quem só quer rezar) e com o efeito errado: quem nunca rolou
até o fim do Kadish nunca soube que a dedicatória existe. A ideia dele resolve
isso sem custar nada, e é melhor que a minha por um motivo simples: **o convite
passou a ser a dedicatória VAZIA**, na mesma vaga e com o MESMO rótulo. Quem lê
"Em memória de · (clique aqui para incluir)" entende de uma vez o que aquilo
vira depois de preenchido. Não há palavra explicando a função; a função se
mostra.

O que ficou valendo, decidido por ele:

- **Fica antes do primeiro verso e desce junto com o texto.** Não é faixa fixa —
  faixa fixa rouba altura de leitura, e o `.memorial-strip` do cabeçalho
  continua desligado desde 27/08 justamente por isso.
- **É permanente até ser preenchido.** Sem "agora não", sem botão de fechar. Ao
  preencher, o convite some e no lugar dele fica a dedicatória — e essa também
  é permanente.
- **Nunca aparecem os dois**, e nunca dois do mesmo. As duas funções agora usam
  `main.prepend` e disputam a mesma vaga; o `atualizarDedicatoria` deixou de
  fazer a dança de mover elemento que fazia antes (era ali que dava para
  empilhar ao trocar de língua).
- O texto novo é só o que está entre parênteses (`CONVITE`, nas 8). O rótulo é o
  `DEDICATORIA`, que já existia nas 8 — nada foi reescrito.
- **A LETRA é outra, e é de propósito (v26).** A primeira tentativa reaproveitou
  também o *estilo* do rótulo da dedicatória — caixa-alta, espaçada, em duas
  linhas — e ele viu na hora: *"poderia ser uma fonte mais discreta, fina, você
  tinha feito uma que estava perfeita"*. Tinha razão, e a razão é de peso
  tipográfico: a dedicatória CHEIA carrega um nome, e caixa-alta espaçada é o
  que segura um nome; o convite não carrega nada — é um sussurro. Agora é uma
  linha só, em Cormorant Garamond 300, 0,95rem, sem caixa-alta, sem espaçamento
  de letra, sem caixa tracejada e **sem risco embaixo** (o risco ficaria mais
  escuro que a própria frase). Mediu 58px de altura na primeira versão e
  **27px** nesta. A dedicatória cheia não mudou.

**Virou checagem** (`testar-dedicatoria.mjs`, no workflow): as 8 línguas com o
memorial vazio, o convite antes do primeiro verso, um só de cada vez, some ao
preencher e volta ao apagar. E, com dentes na regra 6: fora do português, o
texto TEM de ser diferente do português — senão a checagem passaria com o
convite em português nas 8, que é o defeito clássico daqui.

## A fita das camadas no alto (02/09, v27)

Ele: *"gostaria de fazer mais uma linha no topo junto com o nussach e tipo de
kadish, incluindo as configurações do hebraico, tradução e transliteração"*.

Estavam só dentro do ⚙, e quem nunca abriu o ⚙ nunca soube que dá para ocultar
ou destacar uma camada.

**A conta da altura, que é o que decide o desenho.** Medi antes de fazer:

| | |
|---|---|
| cabeçalho de um iPhone, hoje | 165px (tradição+tipo 72 · Reza\|Treino+idioma+mudo 38 · cartão do Kadish 36) |
| a fita nova | **~30px** — as três palavras cabem numa linha nas 8 línguas (273 a 290px de 351 úteis) |
| sobra para o Kadish, somando | **57%** — abaixo do piso de 60% do projeto |

Somar não dava. Afrouxar o piso é o que a regra 3 proíbe. Então a fita **entrou
trocando, não somando**:

- **na REZA do celular** sai o cartão "Por que dizemos o Kadish?" (36px contra
  30px: saldo −6px). Ele já saía no Modo Treino e no celular deitado.
- **no TREINO do celular** sai a faixa `.prayer-meta` — ali o cartão já não
  existia para pagar. Não se perde nada: a reza esconde essa faixa em TODA tela
  desde 27/08.
- **no celular deitado** a fita inteira não aparece: quem vira o telefone de
  lado quer ler, não configurar. Continua no ⚙.
- **no iPad e no computador** nada sai; lá sobra altura.

Medido depois: **62%** em pé e **61%** deitado no iPhone SE, nos dois modos.

**A página Aprender ganhou uma segunda porta, dentro do ℹ**, e isso não é
enfeite: o cartão do alto era o ÚNICO caminho para o `aprender.html`, e escondê-lo
no celular teria sumido com a página inteira para quem usa telefone. Achei isso
ao fazer, não ao planejar.

**Não é um botão que troca de nome.** Ele descreveu "Hebraico (ocultar)" e eu
desaconselhei: é o mesmo defeito de linguagem do "Modo Reza" de 28/08 —
"(ocultar)" tanto pode ser lido como "está oculto" quanto como "aperte para
ocultar", e de nenhuma das duas leituras sai qual é o estado. Aqui **a palavra
não muda; muda o desenho**: apagada e riscada = oculta, dourada = em destaque,
normal = normal. Zero palavra nova, **zero língua nova** — as três chaves já
existiam nas 8 (`layer_hebrew` · `layer_translit` · `layer_translation`), e
desenho não se traduz.

**O ciclo é Normal → Destaque → Ocultar.** Ele tinha proposto começar pelo
ocultar; pular de "sumiu" direto para "está gritando" é um salto grande, e ele
concordou em inverter.

**Uma conta só** (`estadoCamada` + `aplicarCamada` + `pintarCamadas`), lida e
escrita pela fita do alto E pelas três linhas do ⚙. Se fossem duas, elas se
contradiriam — é o defeito que este projeto já pagou caro mais de uma vez.

**A escolha fica guardada no aparelho** (`tefila_camadas`). Sem isso, quem não lê
hebraico teria de ocultar o hebraico toda vez que abrisse o app — e foi por poder
ser uma vez só na vida que dispensamos a pergunta na entrada. Quem nunca escolheu
abre com **as três em Normal**: "Destaque" apaga as outras duas para 45%, e quem
lê hebraico com a transliteração de apoio abriria o app com o apoio já meio
apagado, sem ter pedido.

**Sem pergunta na entrada**, e essa foi a decisão mais importante da rodada. Ele
perguntou se valia perguntar "você sabe ler em hebraico?" ao abrir. Não vale:
está escrito no código, por decisão dele, que o app abre direto no Kadish porque
*"quem abre este app pode ter enterrado o pai ontem, e no minyan não há tempo de
preencher formulário"*. Uma pergunta antes do Kadish é um formulário antes do
Kadish. E "não sei ler hebraico" não quer dizer "não quero ver o hebraico" —
muita gente que não lê as letras quer vê-las assim mesmo. A fita É a pergunta,
respondida com o dedo, e o resultado aparece na hora.

**Uma armadilha de layout, achada pela checagem.** Na primeira tentativa a fita
era um item DENTRO do `.brand`, com `flex-basis:100%`. Isso obrigava um
`flex-wrap` no `.brand` que reorganizava o cabeçalho inteiro: a página passou a
rolar de lado no iPad e no computador (quatro medidas vermelhas), e no celular
deitado o cabeçalho subiu de 79px para 85px mesmo com a fita escondida. Agora ela
é uma **linha própria do `.topbar`**, irmã do `.brand`. Lição velha: mexer no
`flex-wrap` de um contêiner muda o que os OUTROS filhos fazem.

## A dedicatória desce junto com o Kadish (02/09, v28) — e a barra que nunca grudou

Ele, dois pedidos: *"o em memória deve descer junto com a rolagem quando o
kadish rola (aumentar um pouco mais a fonte e colocar numa fonte mais
elegante)"* e *"retirar o em memória do modo treino"*.

**Medido antes de mexer:** a dedicatória saía da tela com **400px de rolagem** e
não voltava mais. Quem começava a rezar perdia de vista para quem estava
rezando. Agora ela mora dentro do `.topbar`, que já é `position: sticky` — então
acompanha a rolagem por construção, e por estar no `.topbar` ela **entra na
conta** do `testar-telas.mjs`. Fosse um elemento fixo por fora, comeria altura
sem nenhuma checagem enxergar.

**E aí apareceu um defeito velho e grande: no celular a barra de cima NUNCA
grudou.** O `overflow-x: hidden` em `html, body` — posto como "Mobile topbar fix"
— faz do corpo um contêiner de rolagem, e um `overflow` diferente de `visible`
num ancestral **mata o `position: sticky`**, calado. Medido: no computador a
barra fica em 0 depois de rolar 600px; no iPhone ela vai para −600 e não volta.
Nussach, tipo, Reza|Treino, idioma, mudo, ⚙, ℹ — tudo sumia e só voltava
rolando até o topo.

Ninguém via porque **nenhuma das vinte checagens rolava a página**. É o mesmo
caminho-que-ninguém-visita do `canPlayType` e do `temState`. O conserto é
`overflow-x: clip`, que corta igual e **não** cria contêiner de rolagem. O
`testar-telas.mjs` passou a rolar 900px e a cobrar que a barra fique — e sabe
falhar: repondo o `hidden`, ele acusa as duas telas de celular pelo nome.

**A letra:** Cormorant Garamond, que é a mais elegante das três do app (as outras
são Lora, do corpo, e Frank Ruhl Libre, do hebraico). Ele pediu por ela duas
vezes — "mais discreta, fina" em 01/09 e "um pouco mais a fonte, e numa fonte
mais elegante" agora. Ficou: rótulo em 1,18rem peso 400, o convite entre
parênteses em 1,05rem itálico leve. É o ar antigo de dedicatória de livro.

**A conta da altura, e uma escolha explícita.** Com a dedicatória grudada, um
iPhone SE (375×667) somava 201px de cabeçalho e a sobra para o Kadish caía para
**56%** — abaixo do piso de 60%. Medi onde havia folga e não havia: o resto do
cabeçalho já está nos pisos de 12px de texto e 30px de botão. Não cabem as duas
coisas. Então:

> **numa tela curta (≤700px de altura) a dedicatória FICA e a fita das camadas
> SAI** — porque a dedicatória é a reza e a fita é ajuste, e o ajuste continua
> inteiro dentro do ⚙, que é onde ele sempre esteve.

É a mesma regra que já valia no celular deitado, agora escrita por ALTURA em vez
de por orientação. Medido depois: **61%** no iPhone SE em pé, nos dois modos, e
os telefones maiores (393×852) mantêm as duas coisas com 66%.

**No Modo Treino a dedicatória não aparece**, a pedido dele: quem está treinando
a boca não está dedicando. Ela volta sozinha ao sair do treino, e o
`testar-dedicatoria.mjs` cobra as três coisas — continua na tela depois de rolar
900px, some no Treino, volta na Reza.

## A dedicatória DENTRO do Kadish (04/09, v41) — a metade do pedido que faltava

Ele, olhando a v40: *"ainda não desceu o em memória e ainda não desce junto com
o kadish"*.

A v40 tinha atendido metade do pedido e eu tinha dado a coisa por feita. A
dedicatória já saíra do `.topbar` e já rolava — medido, some aos 400px e volta
ao subir. **Só que "junto com o Kadish" nunca foi sobre rolagem; era sobre
PERTENCIMENTO**, e disso eu não tinha feito nada.

O que estava na tela dele: um `<div>` irmão do `<main>`, com `padding: 14px 20px`
e `border-bottom: 1px solid var(--rule)`. Ou seja, uma faixa da **largura
inteira da janela** — 1440px no computador dele —, com um risco embaixo
separando-a do texto e encostada no cabeçalho. Lia-se como uma **terceira barra
de cabeçalho**. O Kadish, ao lado, mora numa coluna de 1040px centrada. A
dedicatória não estava no mesmo lugar que o Kadish; estava por cima dele.

Agora ela é o **primeiro filho do `<main>`**: mesma coluna dos versos, mesma
margem, sem faixa, sem risco, sem fundo. Rola junto porque **É o começo do
texto**, não porque alguém calculou uma rolagem. Medido no computador (1440×900,
com nome preenchido): antes o bloco começava a 99px do alto — colado no
cabeçalho — e media 95px com o risco; agora começa a 139px, dentro da coluna, e
mede 68px.

**A vaga deixou de estar escrita no HTML.** Quem a cria é o
`vagaDaDedicatoria()`, que a põe como primeiro filho do `main` e a repõe ali
toda vez — porque o `desenharVersos()` limpa o `main` inteiro antes de
redesenhar, e uma vaga escrita no HTML dentro do `main` sumiria na primeira
troca de Kadish. Escrita FORA do `main`, ela volta a ser faixa de cabeçalho.
Não há terceira opção, e é por isso que ela é criada em código.

**A lição, e é a mesma de 30/08:** o pedido dele tinha duas metades ("junto com
o Kadish" e "rolaria junta") e eu tratei a segunda como se fosse as duas. Quando
ele repete um pedido que eu já dei por atendido, a pergunta não é "será que não
chegou?" — é **qual metade eu não fiz**.


## "Rolar junto com o Kadish" tinha duas leituras opostas (04/09, v42)

Em 04/09 ele olhou a v41 e disse: *"fazer rolar o em memória junto com a rolagem
do kadish (não está indo)"*. Eu tinha acabado de fazer a v41 justamente para
isso. Perguntei, com as duas leituras desenhadas, e ele escolheu:

> **"a dedicatória fica parada no alto acompanhando a leitura"**

As duas leituras da mesma frase eram **opostas** — acompanhar a leitura (ficar à
vista) ou subir com o texto e sair — e em 04/09 eu escolhi a errada sozinho, duas
vezes, em versões seguidas. A regra que fica: **quando um pedido admite duas
leituras opostas, perguntar custa uma mensagem; adivinhar custou três versões.**

**Onde ela mora agora, e por que isso é uma função e não uma regra de CSS.**
No `.topbar`, que é sticky, ela acompanha por construção. Mas o cabeçalho é
altura que o Kadish perde, e o piso do projeto é 60%. Medido com o nome
preenchido:

| tela | cabeçalho | dedicatória | sobra |
|---|---|---|---|
| iPhone SE em pé (375×667) | 124px | 84px na forma de três linhas | **55%** ✗ |
| iPhone SE deitado (667×375) | 78px | 84px | **39%** ✗ |

Não há aperto de letra que resolva 39%. Então `vagaDaDedicatoria()` decide, e é
o **único** lugar que decide:

- **tela de 500px de altura ou mais** → última linha do `.topbar`, grudada.
- **tela mais baixa** (telefone deitado) → primeira linha do texto, como na v41:
  aparece ao abrir e sobe com o Kadish.

E numa tela **de até 700px de altura** ela encolhe para **uma linha só**, com o
rótulo curto `in_memory_of` ("Em memória de"), que já existia nas 8 línguas
desde a faixa antiga — **não é uma segunda cópia do texto**, é a mesma tabela.
Medido depois: 84px → **31px**, e a sobra do iPhone SE em pé volta a **63%**.
Deitado, **61%**.

**A armadilha do `const` em TDZ.** A primeira pintura da dedicatória acontece
ANTES de o `const I18N` ser inicializado, e ler um `const` nessa janela
**estoura** — `Cannot access 'I18N' before initialization`, e a dedicatória
inteira ficava em branco. Por isso o rótulo curto é lido por `rotuloCurto()`,
protegida, e o `<span>` carrega o `data-i18n` para o `applyI18n` preenchê-lo na
primeira volta. Duas rotas, as duas corretas, nenhuma cópia de texto.

**E o risco embaixo dela não voltou.** O risco é o do próprio `.topbar`. Com um
risco só ela é a última linha do cabeçalho; com dois, ela volta a ser a
"terceira barra" de que ele reclamou na v40.

**O traço do "Ocultar" saiu**, no mesmo dia e a pedido dele: *"tire o traço em
ocultar nas configurações"*. O esmaecido sozinho já diz o que o botão faz, e o
risco sobre uma palavra curta lia-se como erro. O "Destaque" maior e em latão
continua.

**E o ben/bat automático NÃO vai existir.** Eu tinha proposto perguntar o nome do
pai e da mãe e montar o nome hebraico sozinho. Ele cortou, e a razão é boa:
*"como você sabe se a pessoa é homem ou mulher para indicar ben ou bat, deixe que
a pessoa preencha na sua língua, o lembrete é para ele"*. O campo do nome
hebraico continua livre, escrito por quem cadastra. É a regra 5 das invioláveis
aplicada a um nome próprio: o modelo não escreve o que é do dono.

**A letra encolheu e o parentesco saiu (mesma v42).** Ele: *"pode diminuir o
tamanho das fontes do in memorian, não precisa colocar parentesco, ele com
certeza lembra, ganha uma linha"*. Rótulo de 0,95rem para **0,85rem**, nome de
1,25rem para **1,05rem**, e a linha da relação ("meu pai") **não aparece mais**
— continua guardada no perfil, some da tela e não dos dados. No computador a
dedicatória foi de 84px para **55px**, de três linhas para duas.

E a linha que ele deu de presente pagou uma coisa: **o nome hebraico voltou para
a tela do telefone**. Ele tinha saído da forma compacta porque, com o parentesco
ainda ali, "Em memória de Itzhak Avraham Cohen · יצחק אברהם בן יוסף" ia a três
linhas num iPhone SE e a sobra caía a 59,7%. Sem o parentesco e com a letra
menor, cabe: **63%** de sobra, com esse mesmo nome longo.

**Duas falhas que a checagem pegou nesta rodada, e as duas eram reais:**

1. **O convite virou um botão de 23px**, contra o piso de 30px do projeto — dedo
   de quem reza de pé, com o sidur na outra mão. O `testar-telas.mjs` o acusou
   pelo nome. Agora ele é `flex` com `min-height: 30px`.
2. **A forma compacta não pegava no convite.** As regras da forma cheia
   (`.convite-dedicar .ded-rotulo`) moram MAIS ABAIXO no arquivo e, com o mesmo
   peso de seletor, ganhavam por serem as últimas. O convite continuava em duas
   linhas (65px) e a sobra do iPhone SE caía a 58%. Os seletores da tela baixa
   passaram a levar `.dedicatoria-fixa .convite-dedicar` no meio. É a mesma
   lição de 02/09, quando as regras de tela grande não pegavam pelo mesmo
   motivo: **neste arquivo, quem vem depois ganha.**

**E uma armadilha nova:** numa tela baixa a vaga vive dentro do `<main>`, e o
`desenharVersos()` limpa o `main` inteiro antes de redesenhar. A segunda troca
de Kadish com o telefone deitado **apagava a dedicatória de vez**, sem erro
nenhum na tela. Por isso o `vagaDaDedicatoria()` a recria quando falta.


## O minyan e o "de pé", em destaque (04/09, v43)

Ele, depois de eu apontar que a página Aprender não mencionava o minyan:
*"devemos incluir a necessidade do minian em destaque e que seja recitado de
pé"* — e, em seguida: *"isso deve aparecer em algum lugar em destaque na página
principal"*. Entrou nos dois lugares.

**Na página Aprender** é um bloco `tipo: "destaque"`, o PRIMEIRO da página, com
fundo mais quente e barra de latão à esquerda. Fica antes do texto dele de
propósito: é o que se precisa saber antes de começar, e o resto da página é o
porquê.

**Na tela principal** é uma caixa no FLUXO do texto, logo antes do primeiro
verso — nunca no cabeçalho. A razão é a de sempre: o cabeçalho é altura que o
Kadish perde, e o piso é 60%. Ali ela não custa um pixel de leitura: está na
tela no instante em que ele abre o app, que é exatamente quando a informação
serve, e sobe com o texto quando ele começa a rezar. Aparece nos dois modos —
pensei em escondê-la no Treino, e desisti: é justamente quem está aprendendo
que precisa saber que a reza pede dez.

**Nenhuma frase é nova.** As duas saíram do que já estava aprovado nas 8
línguas dentro do app: o parágrafo do minyan do painel da ℹ e o "recitado em
pé" do `prayer_source`. Regra 5: o modelo não escreve texto religioso.

**E a checagem do texto dele mudou de pergunta, sem afrouxar.** O
`testar-aprender.mjs` comparava a página INTEIRA, palavra por palavra, com
`fontes/aprender-pt-2026-09-03.txt` — era assim que ninguém podia "melhorar" o
que é dele. Um bloco que não é dele quebraria a comparação, e havia dois
caminhos: afrouxar a conta (que a regra 3 proíbe) ou dizer, seção a seção, de
quem é o texto. Agora **toda seção declara `origem`**: as seis dele são
`origem: "erez"` e continuam conferidas palavra por palavra (742 palavras); o
bloco novo é `origem: "app"`, com uma nota dentro do próprio arquivo dizendo
que foi a pedido dele e que espera o OK dele e do rabino. Quem acrescentar um
bloco tem de assumi-lo por escrito; quem mexer numa palavra dele continua
ficando vermelho.

**A VERSÃO passou a ir no endereço do `aprender.html`.** O `aprender.json` é
buscado com `cache: 'no-cache'`, mas a própria página — onde moram o desenho e
o bloco em destaque — é servida pelo GitHub Pages com o cache dele. Sem isso ele
veria o texto novo com a página de ontem. É a mesma lição do `versao.json` e do
`DADOS` do `sincronia.html`.

**A armadilha do `const` em TDZ apareceu pela segunda vez no mesmo dia**, agora
na nota do minyan: a pintura pode acontecer antes de o `const I18N` existir.
Mesmo remédio — leitura protegida e `data-i18n` no `<span>`, para o `applyI18n`
preencher na primeira volta. Se aparecer uma terceira vez, o conserto certo é
mover as tabelas para o topo do script, não repetir o remendo.

**Cinco pontos do texto dele que ficam esperando o rabino** (analisados em
04/09, a pedido dele):

1. **"Escrito em aramaico"** — os dois últimos versos dos oito Kadishim são
   HEBRAICO (`עֹשֶׂה שָׁלוֹם בִּמְרוֹמָיו · הוּא יַעֲשֶׂה שָׁלוֹם...`). Quem lê a explicação e
   rola até o fim vê a contradição. "Escrito quase todo em aramaico" resolveria.
2. **Os 11 meses e os quatro nussachim** — o texto diz "o costume tradicional"
   sem dizer de quem. Entre sefaradim é largamente difundido recitar pelos doze
   meses, com interrupção. É halachá, é do rabino, e é a pergunta que mais
   importa num app que serve os quatro.
3. **`יהי זכרו ברוך` traduzido como "que sua memória seja uma bênção"** —
   *baruch* é "bendita"; "seja uma bênção" é a tradução de `זכרונו לברכה`. Ou
   muda o português, ou muda o hebraico.
4. **O texto só fala de pais** — para cônjuge, irmão ou filho o costume é de
   trinta dias, e a dedicatória do app aceita qualquer pessoa.
5. **O minyan não aparecia** — este foi resolvido nesta versão.


## A briga por 50 pixels no iPhone SE (04/09, v44)

Ele: *"quero aumentar o em memória, está muito pequeno, bem menor em fonte que
o texto da necessidade de 10 (minian)"*. Tinha razão na comparação: o nome
media 16,8px e a nota do minyan 14px — perto demais para uma ser o nome de um
morto e a outra uma instrução.

Agora o nome é o maior texto da moldura:

| | rótulo | nome | nota do minyan |
|---|---|---|---|
| computador · iPad · celular alto | 16px | **21,6px** | 14px |
| celular baixo | 13px | **17px** | 14px |

**E aqui a conta que decide tudo, escrita de uma vez para não se refazer a cada
rodada.** Num iPhone SE (375×667), no modo reza: o cabeçalho mede 124px, a
barra de baixo 92px, e o piso de 60% deixa **50px** para a dedicatória. Nesses
50px cabem **duas** destas três coisas, nunca as três:

1. letra maior,
2. o nome hebraico ao lado do nome latino,
3. ficar grudada no alto acompanhando a leitura.

- **v42** escolheu 2+3: letra pequena, hebraico visível, 63% de sobra.
- **v44** ele pediu a letra maior. Com o hebraico a 16px a linha quebrava em
  duas, a dedicatória ia a 53px e a sobra caía a **59,5%** — abaixo do piso, e
  o `testar-telas.mjs` reprovou. Entre a letra que ele pediu e o hebraico, vale
  o pedido dele: **o hebraico sai, e só naquele tamanho de tela.** Em celular
  alto, iPad e computador os dois aparecem, e no ⚙ ele continua inteiro.

Medido depois: 63% no iPhone SE em pé, 61% deitado, 64% no iPhone 15, 70% no
computador.

**A nota do minyan numa linha só**, também a pedido dele. Os dois `<span>`
viraram `inline` e o espaço entre eles vem de um `::before` — no HTML eles
estão colados, e sem isso sairia "…sozinho.E é recitado". A caixa foi de 30em
para 40em para a frase caber corrida numa tela grande; num telefone ela quebra
por largura, que é quebra de texto e não desenho.


## O piso que faltava: CONTRASTE (04/09, v45)

Ele: *"o texto do em memória ficou muito pequeno e apagado, o que sugere"*.
Medido contra o fundo de pergaminho, e ele estava certo com folga:

| | tamanho | contraste |
|---|---|---|
| "Em memória e pela elevação da alma de:" | 16px itálico | **3,65 : 1** |
| a nota do minyan | 14px | 8,92 : 1 |
| o nome | 21,6px | 13,82 : 1 |

O rótulo estava a **um terço** do contraste da nota, e abaixo de 4,5:1, que é o
mínimo para texto corrido. Somado ao itálico, que afina as letras, dava
exatamente o "apagado" que ele viu. E com o memorial VAZIO era pior: o convite
inteiro estava nesse 3,65 — a linha que a pessoa precisa **achar** para
cadastrar era a mais apagada da tela.

**O conserto foi de COR, não de tamanho:** o rótulo saiu de `--text-faint`
(#8a7860) para `--text-soft` (#4d3d2d) — 8,92:1, o mesmo da nota do minyan.
Continua sendo legenda (menor, itálico, discreta ao lado do nome). O convite
foi junto, e a opacidade dele subiu de .72 para .85. No celular o rótulo curto
foi de 13px para 14px, casando com a nota. Nenhuma altura mudou: 63% de sobra
no iPhone SE em pé, 61% deitado, 70% no computador.

**A lição, e é uma falha de projeto e não um detalhe desta tela:** este projeto
tem piso de TAMANHO (12px de texto, 30px de botão) e **não tem piso de
CONTRASTE**. Era por aí que a tela podia ficar ilegível sem nenhuma das
dezessete checagens acusar — o mesmo formato dos outros buracos que já custaram
caro aqui (o `canPlayType`, o `temState`, a página que ninguém rolava). Se um
dia sobrar tempo, o `testar-telas.mjs` deveria medir contraste como já mede
altura de botão.


## O tamanho do rótulo, escolhido por ele olhando (09/09, v46)

Ele: *"gostaria de aumentar a fonte em 'em memória e pela elevação da alma de',
o que sugere?"*. Levei **quatro tamanhos à tela dele**, com o nome fixo em
21,6px nas quatro para só o rótulo variar: 16px (como estava), 17,6px, 19,2px e
21,6px. Sugeri 17,6px; **ele escolheu 19,2px**, e a escolha é dele.

O limite de cima é 21,6px, que é o tamanho do NOME: ali os dois empatam e, como
a frase é longa e o nome é curto, a frase passa a pesar mais na tela que o nome
do falecido — o contrário do que uma dedicatória quer dizer. A 19,2px a
proporção rótulo/nome é **0,89**, ainda abaixo de 1.

No celular pequeno quem aparece é o rótulo curto ("Em memória de"), que foi de
14px para **15px** — a mesma proporção. Continua numa linha só e o bloco
continua medindo 31px.

Medido nas 14 combinações (7 telas × com e sem nome), todas acima do piso de
60%: 70,0% no computador, 74,2% no iPad em pé, 67,1% no iPad deitado, 63,4% no
iPhone 15, 62,8% no iPhone SE em pé e 61,3% deitado.

**A prática que funcionou, e vale repetir:** quando ele pergunta "o que
sugere?" num assunto de aparência, a resposta útil não é um parágrafo — é a
tela dele com as opções lado a lado e uma recomendação junto. Ele decidiu numa
mensagem.


## O rótulo empata com o nome, por decisão dele (09/09, v47)

Vendo a v46 na tela, ele: *"ainda está pequeno, pode fazer pelo D — igual ao
nome, 21,6px"*. Feito. Eu disse o porém as duas vezes — a 21,6px o rótulo empata
com o nome e, como a frase é longa e o nome é curto, a frase passa a ocupar mais
tela que o nome de quem partiu — e ele reafirmou. É decisão dele; fica assim.
Se um dia voltar atrás, o caminho é 1,2rem no computador e 15px no celular, que
foi a v46.

**E o pedido dele descobriu um defeito de regra que era meu.** A forma compacta
da dedicatória era escolhida **só pela altura** da tela (`max-height: 700px`).
Com o rótulo a 21,6px, um **iPhone 15 EM PÉ** (393×852) continuava na forma
cheia — e ali a frase quebra em duas linhas, a dedicatória vai a **123px** e a
sobra cai a **60,1%**. Passava por um décimo, e um nome um pouco mais longo
derrubaria.

Um telefone em pé é **estreito mesmo sendo alto**: nenhuma tela de 393px segura
"Em memória e pela elevação da alma de:" a 21,6px numa linha. A regra passou a
ser `(max-height: 700px), (max-width: 480px)` — 480px é a mesma fronteira que o
resto do arquivo já usa para dizer "isto é um telefone". Medido depois, o
iPhone 15 em pé foi de **60,1% para 70,9%**.

A lição, que é a mesma que já aparece três vezes neste arquivo: **uma regra
escrita sobre uma dimensão só mente na tela onde a outra dimensão é que aperta.**

Medido nas 14 combinações: 69,7% no computador, 74,0% no iPad em pé, 66,7% no
iPad deitado, 70,9% no iPhone 15 em pé, 62,8% no iPhone SE em pé, 61,3%
deitado.


## O fio curto no lugar do risco (09/09, v48)

Ele, vendo a v47: *"ficou ótimo, só queria alguma opção diferente, ao invés da
linha separando o em memória de do texto do kadish"*. Levei cinco à tela dele,
todas com a página já rolada — que é quando aquele risco pesa, com o Kadish
passando por baixo: (A) como estava, (B) nada, (C) fio curto que desbota,
(D) um ✦ em latão, (E) sombra suave. **Ele escolheu a C.**

Ela era a recomendação, e não por gosto: é a **única que já existia no
vocabulário do app** — o mesmo desenho do `.vm-line`, o fio que abre o primeiro
verso do Kadish. A dedicatória passa a fechar com o traço com que a reza começa,
em vez de uma régua de canto a canto que não tem par em lugar nenhum da tela.
(O ✦ foi descartado por um motivo concreto: ele já é o ícone do cartão "Por que
dizemos o Kadish?", e repetido deixa de significar.)

**A classe `com-dedicatoria` vem do JS, e isso é o ponto desta rodada.** O fio
só vale quando a vaga está DENTRO do cabeçalho; num telefone deitado ela vive no
fluxo do texto e o primeiro verso já traz o seu próprio `.vm-line` — dois fios
empilhados. Dava para escrever `.topbar:has(> .dedicatoria-fixa)`, e foi a
primeira coisa que me ocorreu. **Num navegador sem `:has()` a regra inteira é
ignorada em silêncio: o risco do topbar FICA e o fio aparece — duas linhas, e
nenhuma checagem daqui veria.** É literalmente o desvio-de-caminho do
`canPlayType`, que já custou dias do iPad dele. Quem decide onde a vaga mora já
é uma função (`vagaDaDedicatoria`), então é ela quem marca a classe: uma conta
só, sem depender do que o navegador *talvez* suporte.

Medido nas 14 combinações, e a troca é limpa: onde a vaga está no cabeçalho o
fio existe e o `border-bottom` do topbar mede **0px**; onde ela está no texto o
fio não existe e o risco volta a **1px**. Sobra para o Kadish: 69,1% no
computador, 73,6% no iPad em pé, 66,1% deitado, 70,3% no iPhone 15, 62,1% no
iPhone SE em pé, 61,3% deitado.


## De uma pessoa para VÁRIAS (09/09, v49)

Ele: *"cadastrar mais de uma pessoa… quando tiver mais de uma, o usuário poderá
selecionar"*, e a linha que ele quer ver: *"Haim Chalom filho de Esther e Ezra"*.

**O armazenamento.** Era um objeto em `tefila_memorial`. Agora é
`{ lista: [pessoa], atual: <id> }` em `tefila_memoriais`. A pessoa `atual` é a
que aparece na TELA; **todas** entram nos avisos de yahrzeit — quem se foi não
deixa de ter yahrzeit porque a reza de hoje é de outro.

**A chave antiga não é apagada.** Ela vira o primeiro da lista e fica onde está,
como cópia de segurança. Migração é o tipo de código que roda uma vez na vida do
aparelho: se falhar, falha calada e sem testemunha, e o que se perde é o nome do
pai de alguém. Provado num navegador: 1 pessoa, virou a atual, nome preservado,
chave antiga intacta.

**As três portas de sempre continuam** — `loadMemorial`, `saveMemorial`,
`clearMemorial`. Mudou o que está por baixo, não o nome da porta, e por isso o
resto do app (e o `testar-telas.mjs`, que escreve na chave antiga) continua
funcionando sem uma linha de mudança.

**"filho de Esther e Ezra" e o botão Filho | Filha.** Para escrever *filho* ou
*filha* o app teria de saber o sexo, e ele mesmo cortou essa adivinhação em
04/09. Então quem cadastra escolhe, num toque. **Sem escolha, a linha da
filiação não aparece** — nunca sai um "filho" chutado. O padrão da frase vem da
tabela I18N, um por língua: isto é gramática, e não se monta com pedaços
("filho" + "de" + nome) sem quebrar em metade das línguas. O hebraico precisa do
*vav* colado (`{a} ו{b}`), e é por isso que até o "e" é um padrão de tabela.

**Duas línguas ficam devendo revisão humana, e está anotado:**
- **Russo** — "сын Эстер и Эзра" pediria genitivo nos nomes próprios, que não se
  declina automaticamente. Usei um travessão (`сын — {a}`), que não é erro, mas
  um falante deveria ver.
- **Francês** — "fils de Esther" é erro; diante de vogal a preposição elide
  (`d'`). É a **única regra de gramática que o app aplica sozinho**, escrita em
  código no `textoFiliacao`.

**A pergunta do pôr do sol.** Quem faleceu depois do pôr do sol já entrou no dia
judaico seguinte. Sem essa pergunta o yahrzeit cai um dia errado **todos os
anos**, e ninguém tem como desconfiar. Entra em branco de propósito: não há
padrão seguro, e sem resposta vale a data como foi digitada, que é o
comportamento de antes.

**O `.ics` leva todas as pessoas, num arquivo só.** Dois calendários colados não
valem — um `.ics` tem um cabeçalho só —, então os eventos de cada pessoa são
extraídos e embrulhados juntos. **O UID leva o id da pessoa**: sem isso, duas
pessoas com yahrzeit no mesmo dia viram UM evento no calendário do telefone e um
dos nomes some sem aviso. Medido: 40 eventos (20 anos × 2 pessoas), um cabeçalho,
os dois nomes.

**No telefone a filiação não aparece**, e é a briga dos 50px de novo: com ela a
dedicatória vai a duas linhas e o Kadish cai abaixo do piso. Está inteira no
iPad, no computador e dentro do ⚙.

**Uma checagem ficou vermelha, e o conserto foi para MAIS forte.** A
`testar-dedicatoria.mjs` apagava a chave `tefila_memorial` por fora e esperava o
convite voltar. Com o cadastro na chave nova, ela passou a olhar o lugar de
ontem. O conserto **não** foi apontar para a chave nova: foi passar a apagar
pelo **caminho do app** (o `removerPessoa`, que é o ✕ da lista). Assim ela prova
o que interessa — quem tira a pessoa vê o convite voltar — e continua valendo se
o armazenamento mudar outra vez. E ganhou uma linha que faltava: **cadastrar
outra pessoa e provar que o convite some**, senão um defeito que nunca mostrasse
a dedicatória passaria verde nas duas linhas anteriores.


## O Destaque medido em pixel fixo, e o padrão que virou (09/09, v50)

Quatro pedidos numa mensagem, mais dois achados numa foto do computador dele.

**1. O texto do minyan é dele agora, palavra por palavra:** *"O Kadish exige
minyan de dez homens adultos e é recitado de pé. Não se recita sozinho, de
preferência deve ser recitado na sinagoga durante o ano do falecimento."* Nos
dois lugares — a nota da tela principal e o bloco da página Aprender — e nas 8
línguas. O português é dele; as outras sete são tradução, e o bloco continua
`origem: "app"`, esperando o rabino.

**2. O único link para fora de todo o app** entrou aqui: o diretório dos Beit
Chabad, a pedido dele (*"onde encontrar um beit chabad para fazer o kadish"*).
É um `tipo: "link"` novo no `aprender.json`, com o rótulo do botão numa língua
por vez — é texto de conteúdo, não da moldura, então mora na seção e não na
tabela `T` da página. Abre noutra aba, com `rel=noopener`: quem está rezando não
perde a página do Kadish por tocar num link.

**3 e 4. Ficou dito que é o falecido.** Os botões ganharam a pergunta acima
("O falecido era filho ou filha?") e os campos viraram "Nome da mãe do falecido"
e "Nome do pai do falecido", nas 8.

**E então ele mandou uma foto do computador: "as letras da tradução e
transliteração estão pequenas".** Estavam, e o motivo estava escrito no CSS:

```css
body.focus-heb .translit  { font-size: 14px; }   /* PIXEL FIXO */
body.focus-heb .pt-merged { font-size: 12px; }
```

O app cresce a letra com a tela desde 27/08 — 28px no celular, 34px no iPad,
40px no computador — mas o **Destaque nunca cresceu junto**. Num computador de
2000px a transliteração ficava presa em 14px, um terço do hebraico ao lado. E o
mesmo defeito pelo avesso no `focus-tr`: 26px fixos, que numa tela grande é o
tamanho NORMAL — ou seja, ali o Destaque **não destacava nada**.

Agora as nove regras são multiplicação do tamanho base, e há um bloco por faixa
de tela. Os fatores saem dos números antigos do CELULAR, onde foram calibrados
(36/28 para o hebraico em foco, 14/19 para a transliteração apagada), então **no
celular a tela fica idêntica ao que ele aprovou** e nas outras cresce.

**A lição, que é a terceira da mesma família neste arquivo:** um número absoluto
escrito dentro de uma regra que convive com regras responsivas mente em toda
tela que não seja aquela para a qual foi calibrado. Foi assim com a coluna de
720px em 27/08, com a forma compacta que só olhava a altura em 09/09, e agora
com o Destaque.

**O PADRÃO DO APP mudou, por decisão dele:** *"deixar como padrão do app a
transliteração em destaque"*. Estava escrito aqui que o padrão eram as três em
Normal, e o motivo era bom — "Destaque" apaga as outras duas para 45%, e ninguém
deve abrir o app com uma camada meio apagada sem ter pedido. **O argumento dele
é mais forte que o meu:** a transliteração é a linha que a BOCA lê, e num app
cujo trabalho é fazer alguém conseguir dizer o Kadish, ela é o texto principal.

Isso obrigou uma **limpeza de uma vez só** com marca nova
(`tefila_camadas_padrao_0909`): padrão só vale para quem nunca escolheu, e sem
trocar a marca o aparelho dele nunca veria o padrão novo. Custo assumido e dito
a ele: quem tinha escolhido outra coisa de propósito perde a escolha nesta
virada.

**Nove linhas do `testar-camadas.mjs` ficaram vermelhas, e as nove eram a mesma
decisão dele escrita em nove lugares** — oito línguas mais a da limpeza, todas
cobrando "abrem em Normal". Atualizadas para o padrão novo **sem afrouxar**:
continuam exigindo os três valores exatos, um a um, e que só uma camada esteja
em destaque. A da limpeza mudou de alvo com razão: cobrava "volta a tudo
Normal", agora cobra "chega ao PADRÃO do app" — que é o que ela sempre quis
dizer.


## Três portas na mesma linha, e um defeito que eu inventei (10/09, v51)

**1. Três portas onde havia uma**, a pedido dele: *"incluir na linha onde está
✦Por que dizemos o Kadish? mais dois links"* — "na linha", e é literal. Uma
embaixo da outra custaria três vezes a altura do cabeçalho, e altura de
cabeçalho é Kadish a menos. Lado a lado, a linha continua medindo **36px**:
mesmo cabeçalho, três caminhos.

| | leva para |
|---|---|
| Por que dizemos o Kadish? | a página Aprender, no texto dele |
| O que é o Kadish? | o painel da ℹ, que já tinha "O que é" nas 8 línguas — **zero texto novo** |
| Onde encontrar um Beit Chabad? | a página Aprender, na âncora `#chabad` |

O subtítulo saiu da primeira porta: com três títulos na mesma linha não há
espaço, e ele dizia justamente o que as duas portas novas agora dizem sozinhas.

**2. A pergunta do cadastro é dele.** Eu tinha escrito "O falecido era filho ou
filha?", ele achou confusa — e estava: toda pessoa é filho ou filha de alguém.
Ofereci três redações e ele escreveu a quarta: **"O(a) falecido(a) era homem ou
mulher?"**, com os botões passando a dizer **Homem | Mulher**, para pergunta e
resposta falarem a mesma língua. O valor guardado continua sendo filho/filha,
que é o que monta a frase.

**3. A frase do minyan mudou outra vez, e continua sendo dele:** *"…Não se
recita sozinho, após a shivá (7 dias de luto) deve ser recitado na sinagoga
durante o ano do falecimento."*

**4. Um defeito de verdade, que eu criei nesta rodada.** O botão antigo chamava
`irParaAprender` **direto** como ouvinte. Quando a função ganhou o parâmetro da
âncora, ela passou a receber o EVENTO do clique no lugar dele — e montaria
`…#[object PointerEvent]`. Ninguém veria: a página abriria igual, só não rolaria
para lugar nenhum. Agora é `() => irParaAprender()`, com o porquê escrito ao
lado.

**5. E um defeito que eu INVENTEI, o que é pior.** Medi a âncora e vi a seção
parando a **475px** do alto da janela. Tomei por defeito e escrevi duas
correções — uma rolagem repetida e um `document.fonts.ready` —, **as duas com
comentários afirmando um defeito medido**. O número não mudou nenhuma das duas
vezes. Só então medi a coisa certa:

| | |
|---|---|
| rolagem | 2910 |
| rolagem **máxima** da página | 2910 |
| seção inteira na tela | sim (topo 475, fim 749, janela 900) |

A seção do Beit Chabad é a **última**: chegando ao fim do documento não há mais
para onde rolar, e ela não encosta no alto porque não existe conteúdo abaixo
dela. **Nunca houve defeito.** As duas correções saíram e o achado verdadeiro
ficou escrito no `aprender.html`.

A lição, e ela é sobre mim: **escrever no código que um defeito foi medido, sem
ter medido a coisa certa, é pior que código inútil — é uma mentira deixada para
quem ler depois.** Duas correções entraram antes de eu conferir se havia o que
corrigir. A regra que já existia aqui — medir antes, e medir a pergunta certa —
vale também quando o número parece obviamente errado.

## Três portas com pop-up, o QR e o panfleto (10/09, v52)

Quatro pedidos numa mensagem, mais dois que ele mandou tirar no meio da rodada.

**1. As três portas abrem pop-up, com o conteúdo daquela porta e só dele.**
Ele: *"quando clicar nos menus, abrir pop ups só com o conteúdo relevante ao
menu e com título igual ao do menu"*. Antes, duas das três largavam a pessoa na
página Aprender inteira e a terceira abria o painel da ℹ completo — quem
perguntava "o que é o Kadish?" recebia tudo o que o app sabe e tinha de procurar.

**Zero texto novo.** As duas primeiras portas montam o pop-up com seções da
tabela `SOBRE`, que já existe nas 8 línguas, e a do Beit Chabad busca o
`aprender.json` na hora e usa a seção com `ancora === 'chabad'`. O que muda é
quais seções entram:

| porta | o que o pop-up mostra |
|---|---|
| O que é o Kadish? | SOBRE 0 e 2 (o que é · desde quando) |
| Por que dizemos o Kadish? | SOBRE 1 e 3 (por que · por que em comunidade) + "ler mais" |
| Onde encontrar um Beit Chabad? | a seção do `aprender.json` + o botão para o diretório |
| o ℹ (que continua existindo) | as quatro seções, com o rodapé |

**As seções são escolhidas por POSIÇÃO, nunca pelo título.** O título muda de
língua; o índice não. Escolher por texto funcionaria em português e falharia
calado nas outras sete — é exatamente a família de defeito que este arquivo já
registra três vezes.

**2. A frase do minyan mudou de novo, e continua sendo dele**, palavra por
palavra: *"O Kadish exige minyan de dez homens adultos e é recitado de pé. Deve
ser recitado normalmente numa sinagoga durante o período de luto."* Nos dois
lugares (a nota da tela principal e o bloco da página Aprender) e nas 8 línguas.

**3. O QR: `gerar-qr.mjs` → `qr/kadish.svg` e `qr/kadish.png`.**
**UM código, e não um para iPhone e outro para Android.** Não há app nas lojas;
o que existe é um endereço na web, e um endereço é um endereço. Dois códigos
seriam duas contas para a mesma pergunta — o defeito que este projeto já pagou
caro mais de uma vez.

O script **lê o código de volta** com uma câmera de software (zxing) antes de
dar por feito, e reprova se o que sai não for o endereço que entrou. Sem isso,
um QR quebrado só se descobre com a folha já impressa e pendurada na parede.
Correção de erro `h` (o nível mais alto), na cor do app.

**4. `panfleto.html` — a folha A4 para o display da sinagoga.**
Nas 8 línguas (`?lang=`), uma folha só, `@page A4`. O QR é o **SVG**, nunca o
PNG: numa folha impressa o SVG não perde nitidez em tamanho nenhum, e QR borrado
não lê.

**O primeiro desenho pôs o QR num canto de 62mm e sobrou um vazio de 400px no
meio da folha.** Numa parede isso é o defeito inteiro: quem passa a um metro
tem de ver o CÓDIGO, não ler a página. Agora o QR é o centro, com **88mm de
lado**, e as duas explicações ("Como usar" · "O que o app faz") ficam embaixo em
duas colunas. Medido nas 4 línguas conferidas: uma página no PDF, o hebraico em
RTL com as colunas e a barra da nota espelhadas, nenhum erro de console.

**5. O contador de almas SAIU, e ele estava certo.** Ele: *"retirar no menu
configurações: Junto com você, neste ano, 12.847 almas estão sendo honradas pelo
mundo mock"*. Aquilo era **um número inventado**, com uma etiqueta "mock" ao
lado — escrito um dia como enfeite de maquete e nunca ligado a coisa nenhuma.
Um app que serve enlutados não pode dizer um número que não mediu. Saíram o
bloco, o CSS e as 8 chaves `honoring_*`. O contador de verdade continua onde
sempre esteve (`contador.js`, por aparelho, e o Cloudflare esperando o endereço
dele).

**6. O aviso "Rascunho — este conteúdo ainda não foi revisado pelo rabino" saiu
da página Aprender**, a pedido dele. **O registro NÃO saiu:** o
`revisado_pelo_rabino: false` continua no `aprender.json`, e o
`testar-aprender.mjs` continua cobrando que ele seja `false` — o que mudou é a
legenda na tela, não a verdade no arquivo.

E a checagem **mudou de pergunta sem afrouxar**: ela cobrava "a página MOSTRA o
aviso"; agora cobra "a página NÃO mostra o aviso". Continua sabendo falhar — se
alguém repuser o aviso, ela acusa a língua pelo nome. Deixá-la só de olho em
outra coisa é que teria sido afrouxar.

A marca d'água **RASCUNHO — AGUARDANDO REVISÃO RABÍNICA dos folhetos
imprimíveis (`gerar-pdf.mjs`) continua**: aquilo é papel que vai à mão do
rabino, e ele não pediu para tirar de lá.

## As três portas no telefone, e a conta que media a coisa errada (10/09, v53)

Ele mandou a foto do iPhone ao lado da do computador: *"no app no iPhone não
aparece a fileira com as 3 explicações… como podemos fazer o menu do app ficar
mais friendly, mais parecido com o que temos no computador, talvez ocultando a
frase o Kadish exige minian, que ocupa boa parte da tela"*.

**Por que ela sumia, e não era gosto meu.** No computador os três cabem lado a
lado. Num iPhone não: com os títulos inteiros e `flex: 1 1 220px`, três botões
de 220px numa tela de 375 **empilham em três linhas — 119px** de cabeçalho, e a
sobra caía a 42%. O que estava errado era o FORMATO, não a ideia.

Agora ela cabe, e a troca é honesta: **30px de fileira, pagos pelas 27px que a
nota do minyan devolve.** Medido no iPhone SE: o primeiro verso começava a
304px e passou a começar a 303px — o Kadish não perdeu um pixel e o telefone
ganhou as três portas.

- **Rótulo curto só no telefone**, em `<span class="ls-curto">` ao lado do
  inteiro. São DOIS spans e não uma troca de texto por JS: cada um leva o seu
  `data-i18n` e o `applyI18n` preenche os dois na mesma volta, então não há
  caminho em que um fique em português nas 8. O **título do pop-up continua o
  inteiro** — a pergunta completa aparece ao tocar.
- **`flex: 1 1 auto`, nunca `1 1 0`.** Com base zero os três recebem a mesma
  largura, e as três perguntas não têm o mesmo tamanho: "Por que dizemos?" saía
  **"Por que dize…"**. Com base `auto` cada um parte da largura do seu texto.
- **12px e o ✦ some.** A primeira tentativa usou 11.5px e um ✦ de 9px, e o
  `testar-telas.mjs` acusou os dois pelo nome — 12px é o piso do projeto. O ✦
  sai em vez de encolher: ele é enfeite, quem precisa caber é a palavra.
- **A nota do minyan mostra só a primeira metade no telefone** (`nm-inicio` /
  `nm-resto`). Não é frase reescrita: são as palavras dele, e o telefone mostra
  menos delas. A segunda continua inteira no ℹ e na página Aprender.

**O buraco que isto descobriu, e é o mais importante da rodada.** O piso de 60%
descontava o cabeçalho e a barra de baixo e **dava todo o resto por Kadish**.
Não é: a caixa do minyan mora no FLUXO do texto, acima do primeiro verso, e
comia 85px sem nada acusar. A checagem dizia 61% e o Kadish tinha **41%** da
tela — **2 versos de 16** visíveis na primeira tela de um iPhone SE. Mesmo
formato dos outros buracos daqui (`canPlayType`, `temState`, a página que
ninguém rolava), com um agravante: **este estava dentro da conta que já
existia.**

Agora a pergunta é onde o **PRIMEIRO VERSO** começa, e ela achou logo um defeito
de verdade: **no telefone DEITADO chegavam aos versos 18% da tela.** Um iPhone
SE deitado tem 667px de LARGURA, então as regras de `max-width: 640px` nunca
chegaram nele e ele mostrava a nota inteira. É a mesma lição de 09/09 — *uma
regra escrita sobre uma dimensão só mente na tela onde a outra dimensão é que
aperta*. Deitado a nota agora sai inteira, pela razão que já tira dali o cartão
e o sufixo do tipo: quem vira o telefone de lado quer ler. Foi de 18% para
**42–45%**.

**E o MIN_LEITURA deixou de ser o juiz.** Com a fileira dentro do cabeçalho ele
reprovava o iPhone SE (56%) numa mudança em que o Kadish ficou com a MESMA
altura (41% antes e depois): os mesmos 30px, só que do lado de dentro de uma
linha arbitrária. **Isto não é afrouxar.** O `MIN_KADISH` cobre tudo o que ele
cobria — cabeçalho mais alto empurra o primeiro verso para baixo — mais o que
ele nunca viu. E para isso não ser só uma porta aberta com placa de fechada,
existe a **prova**: `node testar-telas.mjs <base> --provar` incha o cabeçalho
em 200px e exige que a checagem fique VERMELHA. Roda e acusa (11%).

O `MIN_KADISH = 0.40` é **catraca, não ideal**: é o pior caso medido hoje (41%,
iPhone SE em pé, na reza). Sobe quando o pior caso subir; nunca desce.

**O número que fica para ele decidir um dia:** num iPhone SE ainda são 2 versos
de 16 na primeira tela. O cabeçalho do telefone tem 204px em quatro linhas,
contra uma linha no computador. Ele perguntou sobre isso e ficou para depois de
testar esta versão — uma mudança de comportamento por versão.

## O icone na tela do telefone (10/09, v54)

Ele: *"queria um qr code que gerasse um ícone no iphone/android para acesso ao
app"*.

**A correção honesta veio primeiro, porque muda o que dá para prometer: um QR
só carrega um endereço.** Nenhum código de barras instala coisa alguma — nem o
da App Store. Quem faz o ícone aparecer é a PRÓPRIA PÁGINA, e ela precisava de
duas coisas que não tinha. **O QR não mudou e não precisava mudar.**

**1. O manifesto era mentira, e ninguém podia ver.** Ele existia — embutido no
HTML como um `data:` — com **um ícone em SVG**. O Android **não instala com
ícone SVG**: pede PNG de 192 e de 512. Ou seja, o "Instalar app" **nunca podia
aparecer**, e nada dava erro em lugar nenhum. É exatamente o formato do
`canPlayType` e do `temState`: um caminho que ninguém visitava. O `start_url`
também apontava para `./` (o index.html) e não para o app — quem instalasse
cairia na porta errada.

Agora é `manifest.webmanifest`, arquivo de verdade, com os três PNG e caminhos
**relativos** (o app é servido de subdiretório, e o endereço pode mudar — ele
está decidindo isso).

**2. `gerar-icones.py` desenha os quatro ícones**, e a folga muda por quê: o
Android **recorta o ícone em círculo**, então o `maskable` leva 20% de margem
em vez de 8%. O do iPhone é etiqueta separada — **o iOS ignora o manifesto para
o ícone** e lê só o `apple-touch-icon`.

**O erro que esse script me ensinou, e é dos bons.** A primeira tentativa
desenhou o ק com a **DejaVu Serif Bold, que não tem hebraico**: saiu o
retângulo vazio do "caractere ausente". E o meu teste disse que estava tudo
bem — **eu medi a CAIXA do glifo, e a caixa vazia também tem caixa.** Só
olhando o desenho é que se viu. Agora a prova compara o desenho do ק com o de
um caractere que não existe em fonte nenhuma; se forem iguais, o script para.
*Medir a coisa certa não é medir com cuidado — é escolher a pergunta certa.*

**3. O convite de um toque, e ele é diferente em cada sistema**, porque os dois
sistemas não instalam igual:
- **Android** avisa (`beforeinstallprompt`) e entrega um pedido guardado; o
  botão dispara a caixa do próprio sistema.
- **iPhone** não tem esse aviso. Ali **não há botão** — há a instrução
  ("Compartilhar → Adicionar à Tela de Início"). Prometer um botão que não
  instala nada seria mentir para quem está rezando.

Regras que o convite respeita: mora no **pé** da tela, nunca por cima do
Kadish; espera **12s** (quem abriu para rezar agora não pode receber uma caixa
na cara); some para sempre com "Agora não"; não aparece para quem já instalou;
e todo texto vem da I18N nas 8.

**Dois defeitos que a checagem nova pegou, e os dois eram reais:**

1. **A barra do áudio ficava POR CIMA do convite.** O botão aparecia na tela e
   não respondia ao toque. O `bottom` era um número fixo; agora é calculado da
   **altura medida** da barra, que muda (92px em pé, 66px deitado). A checagem
   não pergunta "estão sobrepostos?" e sim **"quem está no ponto do botão?"** —
   `elementFromPoint`, que é o que o dedo encontra.
2. **O aviso de privacidade tapava o convite**, e o meu primeiro conserto
   perguntou a coisa errada: *"o aviso está na tela agora?"*. Ele só aparece
   1,2s depois de carregar, então o convite passava no vão e o aviso caía por
   cima. A pergunta certa é **"ele já respondeu?"**, e a resposta mora no
   `localStorage` — a mesma conta que o próprio aviso usa. Uma conta só, de
   novo.

**`testar-instalar.mjs`** entrou no workflow. Ela cobra o manifesto, que todo
ícone existe mesmo (um caminho errado ali não quebra nada visivelmente: o
telefone só não oferece instalar), que o `start_url` abre o app, e o convite
nas 8 — inclusive que fora do português o texto é diferente do português.

**O desenho do ícone ficou com ele.** São dois: a estrela que o app já usa
desde 21/08 e o ק de קדיש. Levei os dois à tela dele e ele preferiu **ver no
telefone primeiro** — então **ficou a estrela**, que é o que já estava, e nada
mudou visualmente. Trocar é `python3 gerar-icones.py letra`.

## "Tentei e não aparece a opção" (10/09, v55) — o navegador de dentro da câmera

Ele tentou os dois toques e não achou nada: *"tentei, mas não aparece a opção:
iPhone/iPad: abrir o app → Compartilhar → Adicionar à Tela de Início"*.

**A foto respondeu.** Ele apontou a câmera para o panfleto e tocou no balão
amarelo do endereço — e isso abre uma **janelinha por dentro do próprio
aplicativo da câmera**, não o Safari. Nenhum navegador embutido tem "Adicionar
à Tela de Início": nem o da câmera, nem o do WhatsApp, nem o do Instagram. A
instrução estava certa e o caminho dele não passava por ela.

E há a segunda armadilha, que pega quem chega ao Safari certo: **a opção fica
abaixo da fileira de aplicativos**, e quem não rola a lista jura que não existe.

**O que entrou:**

1. **O app reconhece a janelinha embutida** (`ehEmbutido`) e, em vez de repetir
   uma instrução que ali não funciona, diz o que fazer: *"você abriu por dentro
   de outro aplicativo… copie o endereço e abra no Safari"*, com um botão que
   **copia o endereço**. Se a área de transferência for negada, ele mostra o
   endereço na tela para copiar a dedo — nunca fica sem fazer nada.
   Como se reconhece: no iOS o Safari de verdade põe `Safari/` no nome do
   navegador e a janelinha não põe; no Android a marca é `; wv)`; e há os nomes
   dos aplicativos (FBAN, Instagram, WhatsApp…), que são o sinal mais certo.

2. **"Como faço" abre os passos**, numerados, dentro do painel do ℹ **que já
   existe** — um overlay só no app, não dois. Três passos no iPhone, dois no
   Android, e o passo 2 diz em negrito o que ninguém conta: *"role a lista para
   baixo — é aqui que quase todo mundo desiste"*.

3. **O ícone de Compartilhar é DESENHADO em SVG**, nunca escrito com um
   caractere de fonte. É a lição do ק de 10/09 aplicada antes de doer: um glifo
   que a fonte não tenha vira retângulo vazio, e ninguém vê até olhar.

4. **O panfleto passou a dizer o NAVEGADOR** — "abra o endereço no **Safari**",
   "abra no **Chrome**" —, que era justamente a palavra que faltava.

**Um defeito antigo que apareceu no caminho, e vinha da v52:** o
`.info-note` tem fundo, borda e recheio, e os pop-ups o esvaziavam com
`textContent = ''` — o que deixa **uma caixa em branco na tela**. Estava assim
nos TRÊS pop-ups das portas desde a v52 e ninguém tinha visto. O conserto é uma
regra só, `.info-note:empty { display: none }`, que resolve os quatro lugares em
vez de cada um lembrar de escondê-la.

**E a barra do convite encolheu de três botões para dois:** a linha de resumo
dizia a mesma coisa que o botão "Como faço" ao lado dela, e num telefone de
390px isso espremia tudo e quebrava o título em duas linhas. Medido: 88px → 56px.

O `testar-instalar.mjs` cobra os dois caminhos — Safari (3 passos, com o
Compartilhar desenhado) e janelinha embutida (aviso + botão de copiar, e
**nenhum** passo) — e que os passos existam nas 8 línguas sem cair no português.

**E ela ficou vermelha nas 8 quando a linha de resumo saiu**, porque cobrava
justamente essa linha. **Mudou de pergunta sem afrouxar:** o que ela garantia
era *"no iPhone a pessoa é ensinada, na língua dela"*, e essa garantia não
encolheu — mudou de lugar. Agora ela cobra o botão **"Como faço"** (visível, com
texto próprio da língua e nos 30px de piso), e os passos em si continuam
conferidos um a um, nas 8, logo abaixo. É mais do que antes, não menos.

## O nome em hebraico, os lembretes escolhíveis, e "Onde rezar?" (11/09, v56)

Ele mandou seis coisas num "último teste". As do app entraram aqui; o domínio
saiu numa versão própria.

**1. Os rótulos pedem hebraico**, nas 8: *"Nome (de preferência em hebraico)"*,
*"Nome da mãe do(a) falecido(a) (de preferência em hebraico)"* e o mesmo para o
pai. O exemplo do campo virou `חיים בן עזרא`. É a prática tradicional — o nome
com que se reza é o hebraico.

**2. "Haim Chalom filho de Tera e Ezra" virou UMA frase**, e agora aparece
também no telefone. Ele: *"ao invés de 'em memória de Haim' deve ser 'Haim
filho de Tera (mãe) e Ezra (pai)'"*. O motivo de ele estar vendo só o nome
estava escrito no CSS: a filiação era um bloco separado embaixo e **saía do
telefone** desde 09/09, pela briga dos 50px. Agora é `display: inline` dentro da
frase do nome, a 0,86em. Medido: **43% aos versos** no iPhone SE, acima do piso
de 40%, e a dedicatória mede 22px.

**3. O botão de editar diz a PALAVRA.** Ele: *"poder clicar no nome e alterar"*
— e dava, pelo **✎**, que ele não achou. É o mesmo defeito de linguagem do
"Modo Reza" de 28/08: um desenho que só quem já sabe entende. A palavra
`mem_editar` já existia nas 8; o que mudou é que ela aparece, em vez de ficar só
no `title` — que num telefone ninguém vê, porque não há mouse parado em cima.

**4. Os lembretes do calendário viraram escolha**, quatro caixinhas **todas
marcadas**: quem não mexer em nada continua com os quatro avisos por 20 anos,
exatamente como antes. E aqui houve um defeito meu, pego na prova:

> **NÃO PEDIR é diferente de PEDIR NENHUM.** Na primeira versão, `[]` caía no
> padrão e devolvia os quatro avisos a quem tinha desmarcado as quatro caixinhas
> de propósito. Agora `null` (não pediu) → os quatro; `[]` (pediu nenhum) → o
> evento entra no calendário sem despertador.

Provado: 80 alarmes sem escolha · 0 com `[]` · 20 só com "no dia" · 40 com dois
· sempre 20 eventos.

**5. "Beit Chabad" virou "Onde rezar?"** (e "Onde rezar o Kadish?" nas telas
grandes), escolha dele entre quatro. Não exclui ninguém — serve para sinagoga,
minyan ou Beit Chabad — e o pop-up continua levando ao diretório do Chabad, que
é o único que temos.

**6. O campo "Nome hebraico (opcional)" saiu da TELA, e o dado NÃO saiu.** Com o
campo do nome pedindo hebraico, eram duas contas para a mesma pergunta — o
defeito que este projeto mais pagou caro. **Mas apagar o `<input>` do HTML teria
apagado o nome hebraico de quem já cadastrou**, calado: o `setupSave` lê o campo
e grava, então sem campo ele gravaria vazio no primeiro toque em Salvar. Ele
virou `type="hidden"`. Provado num navegador: abrindo e salvando um cadastro
antigo, o `חיים בן עזרא` continua guardado e continua na tela ao lado do nome.

**Uma nota sobre uma checagem vermelha que NÃO era defeito:** a
`testar-instalar` reprovou com `ERR_CONNECTION_REFUSED` porque duas rodadas
disputaram a porta 8896 e o servidor não estava de pé. Rodada sozinha, verde.
Isso não é motivo para confiar num vermelho — é motivo para ler o vermelho antes
de chamá-lo de falso.

## O cartão de 10 × 15 cm para o display de mesa (11/09)

Ele: *"quero colocar a folha num display, 15cm de altura por 10cm de largura,
me sugira 3 opções"*. O `panfleto.html` continua sendo o A4 de parede; o
`display.html` é o cartãozinho de mesa. Três formas, por `?f=A|B|C`, nas 8
línguas.

**A distância de leitura é o que decide o desenho, e ela é outra.** O A4 na
parede é visto a um metro ou mais, e por isso o código lá tem 80mm. O cartão de
mesa é olhado de passagem, a meio braço — mas o código não pode encolher à
vontade: uma câmera de telefone pede uns 3 cm para ler com folga, e papel em
cima de mesa pega reflexo.

| | o que tem | QR |
|---|---|---|
| **A** | o código e mais nada | **62mm** |
| **B** | o código e três passos | 46mm |
| **C** | o Kadish em hebraico, depois o código | 50mm |

Recomendei a **A**, pela razão acima: num cartão de passagem, quem tem de ser
grande é o código, não o texto.

**O `kadish.app` escrito por extenso voltou ao papel**, e isso mudou de figura
no mesmo dia: em 10/09 ele mandou tirar o endereço do panfleto, com razão —
`erezchalom-a18y.github.io/tefila-kadish` é longo, feio e tem o nome dele. Um
endereço curto que se decora é outra coisa: quem não conseguir apontar a câmera
digita.

**Uma pergunta que não é minha, e ficou dita a ele:** a forma **C** põe o texto
do Kadish num cartão que fica em cima de uma mesa, e isso tem implicação de
respeito ao texto sagrado. É do rabino. A e B não têm essa questão.

### As formas COMPLETAS, e o arquivo de textos que nasceu daí (11/09)

Ele, vendo as três primeiras: *"achei que ficou muito curto, favor incluir as
explicações e mais features"*. Entraram a **D** (completa) e a **E** (completa
com o hebraico): o MESMO conteúdo da folha A4 — os três passos, os cinco itens
do que o app faz e a nota do minyan — num cartão de 10 × 15 cm. Cabe porque as
duas listas vão **lado a lado**: 100mm de largura são 86mm úteis, e empilhá-las
gastaria altura que o cartão não tem.

**Daí nasceu o `textos-impressos.js`.** A saída óbvia era copiar as frases do
panfleto para o cartão — e seriam **duas cópias das mesmas palavras em 8
línguas**. No dia em que alguém corrigisse uma só, a folha da parede e o cartão
da mesa passariam a dizer coisas diferentes na mesma sinagoga, sem nada acusar.
É o defeito de sempre com outro nome. Agora os dois leem o mesmo arquivo, e as
frases foram MOVIDAS sem uma letra mudada — o `gerar-panfleto.mjs` prova, a cada
rodada, que o A4 continua igual.

**Três defeitos apareceram, e os três são sobre medir:**

1. **A minha conta de "transbordou?" estava cega.** Eu perguntava se o
   `scrollHeight` cresceu — e o cartão tem `overflow: hidden`, onde texto
   cortado aparece como se coubesse. Deu "sobra 0px" nas vinte medidas, idêntico,
   que é o cheiro de uma conta que não mede nada. A pergunta certa é **"algum
   filho passa da borda de baixo?"**.
2. **A nota do minyan saía DUAS VEZES** no mesmo cartão, na caixa e no rodapé:
   ao passar para a tabela compartilhada, o rodapé pegou o campo `nota` (que é a
   frase do minyan) em vez do `rodape`. **Nenhuma medida viu; a foto viu.**
3. **O passo 1 dizia "aponte para o código AO LADO"**, e o código virou o centro
   da folha em 10/09 — ninguém corrigiu a frase. O cartão, que o põe em cima,
   tornou o erro óbvio. Agora diz "acima", que é verdade nos dois papéis.

**`gerar-display.mjs`** escreve os 40 PDFs (5 formas × 8 línguas) e prova, antes
de gravar: o QR lido de dentro do PDF, uma página, o tamanho exato de 100×150mm,
nada passando da borda, e a nota não repetida. Provado que sabe reprovar:
inchando o QR para 78mm ele acusa *"o conteúdo passa 51px da borda de baixo"* e
não grava nada.

## O título virou Kadish.app, e um erro de leitura meu (11/09, v58)

Ele: *"o site já está no ar, só mudar o título de Tefilá - Kadish do enlutado -
v3 para Kadish.app"*. Trocado no `engine.html` e no `index.html`, que são as
duas portas do app.

**O "· v3" saiu junto.** Era de uma numeração antiga que não existe mais — a
versão de verdade é a da barra do alto, vinda da constante `VERSAO`. Dois
números de versão no mesmo app é o tipo de coisa que passa a mentir sozinha no
dia em que alguém esquece um deles.

**E fica registrado um erro de leitura meu, porque ele agiu com base nele.**
Durante toda a virada do domínio eu li o `403` de `http://kadish.app/` como "o
GitHub ainda não aceitou o endereço", e mandei ele conferir o Settings → Pages.
O `403` era do **proxy deste contêiner**, que recusa conectar em hosts fora da
lista dele — a mesma recusa que já aparecera no `github.io` com a palavra
`connect_rejected`. Eu **não tinha como verificar o site daqui**, e tratei uma
limitação minha como defeito do domínio dele.

A regra que fica, e é irmã da de 10/09 sobre a caixa do glifo: **quando a
medição vem de um lugar que pode estar cego, a primeira pergunta é se o
instrumento enxerga** — não o que o número diz. Neste ambiente, `403` e `000`
em endereço externo são suspeitos de proxy até prova em contrário; quem tem a
resposta sobre o `kadish.app` é o navegador dele.

**E no dia seguinte eu quase repeti o erro com um instrumento mais sofisticado.**
Abri um soquete direto nos quatro IPs do GitHub e pedi o certificado com SNI
`kadish.app`, para conferir se o HTTPS estava emitido. Voltou vazio nos quatro,
e eu escrevi "não serve · certificado vazio" — contra uma tela do GitHub que
dizia *"Your site is live"*, DNS ✓ e Enforce HTTPS marcado.

Duas coisas erradas nessa medida, e as duas são de método:

1. **O `getpeercert()` do Python devolve `{}` quando `verify_mode` é
   `CERT_NONE`.** Não era "certificado vazio"; era a biblioteca não montando o
   dicionário. Pedindo `binary_form=True` o certificado aparece inteiro. Medi a
   coisa errada — o mesmo formato da caixa do glifo de 10/09.
2. **E o certificado que aparece não é do GitHub:**

   ```
   subject = CN = kadish.app
   issuer  = O = Anthropic, CN = Egress Gateway SDS Issuing CA (production)
   ```

   Ou seja, o soquete "direto" nem sai daqui: o proxy do contêiner termina o
   TLS e assina um certificado dele. **Não existe medida de `kadish.app` feita
   deste ambiente** — nem por `curl`, nem por soquete cru. O que eu chamava de
   prova era o proxy me respondendo.

A regra ganha dentes: neste contêiner, antes de afirmar qualquer coisa sobre um
endereço de fora, **olhar quem assinou o certificado**. Se for a Anthropic, a
medida é do proxy e não vale.

**E ainda assim eu pus um VIGIA em cima da medida quebrada.** Deixei um script
de uma hora perguntando de minuto em minuto se o certificado tinha saído,
escrito com o mesmo `getpeercert()` sob `CERT_NONE` e o mesmo soquete que morre
no proxy. Uma hora depois ele anunciou: *"o GitHub ainda não emitiu o
certificado"*. **Aquele script não tinha como dizer outra coisa** — nem se o
certificado estivesse emitido havia um dia. Era uma checagem que só sabia
reprovar.

É a regra 3 pelo avesso, e um espelho da prova do `--provar` do
`testar-telas.mjs`: uma checagem que nunca poderia ficar verde não mede nada, do
mesmo jeito que uma que nunca poderia ficar vermelha. **Antes de deixar uma
checagem rodando, provar que ela sabe passar E que sabe falhar.** O script foi
apagado para não enganar quem o achasse depois.


## O cartão do rabino (14/09) — e o folheto do ChatGPT que o motivou

Ele mandou um folheto que pediu ao ChatGPT e disse: *"achei interessante a
ideia que veio, uma para entregar ao enlutado talvez ainda no cemitério pela
chevra kadisha e outro para ser usado pelos rabinos na sinagoga, antes de
fazer qualquer alteração me dê sua opinião, de forma crítica"*.

**A ideia dos dois leitores é dele e é melhor que a minha.** Eu tinha um papel
de parede (o A4) e um de mesa (o cartão), e os dois falam com QUEM REZA. Ele
viu que há dois outros momentos — a mão do enlutado no cemitério e a mão do
rabino na sinagoga — e que nenhum papel meu servia a eles.

**O que o folheto do ChatGPT tinha de errado, medido:**

1. **O QR levava para o lugar errado.** Lido de dentro do PDF, ele devolvia
   `https://kadish.app/panfleto.html` — que é o CARTAZ, não o app. Quem
   apontasse a câmera cairia numa página que diz "aponte a câmera para o código
   acima". Um círculo. É o defeito que só se descobre com o papel já
   distribuído, e é a razão de o `gerar-display.mjs` e o `gerar-panfleto.mjs`
   lerem o código de volta antes de gravar.
2. **O corpo inteiro era texto novo escrito por um modelo**, sobre halachá e
   sobre o sentido do Kadish. É a regra 5 das invioláveis.
3. **Faltava o lembrete do yahrzeit** — possivelmente a coisa mais útil do app
   para quem acabou de enterrar alguém — e faltavam os quatro nussachim.
4. **A4 solto, com quase metade da folha vazia**, para entregar na mão de quem
   está com o casaco e a família em volta.

Ele respondeu: *"folheto do rabino, 10X15 não a4, bem na linha do que já
fizemos, talvez tirando excessos"* e, no meio da rodada, *"fazer só em
português por enquanto"*.

**A forma R do `display.html`, e por que ela não é a D com uma linha a mais.**
As formas A–E falam com quem reza. O rabino não precisa que lhe expliquem o que
é um minyan — **a nota do minyan, que nas outras é informação, na dele é
barulho, e por isso SAI.** E ele tem uma pergunta que nenhuma das outras
responde, e é a que decide se ele recomenda o app: **tem o nussach da minha
casa?** Por isso os oito Kadishim ocupam o meio do cartão.

**Texto novo: quatro frases, e só uma delas é minha de verdade.** A `rab_sub`
é nova (nas 8, esperando o olho dele). O `rab_hOito` é um título. E o
`rab_yatom`/`rab_derabanan` são **copiados verbatim** do objeto `titles` do
`engine.html` — são as mesmas palavras que o rabino vê na tela. Os quatro nomes
de rito também: `Ashkenazi · Chabad · Sefard · Sefaradi`, iguais aos quatro
botões do alto do app, que não se traduzem em lugar nenhum do projeto. Quem
puser o cartão ao lado da tela lê a mesma palavra nos dois.

Os quatro itens do "o que o app faz" são escolhidos **por POSIÇÃO** (0,1,2,3),
nunca pelo texto — o título muda de língua, o índice não. Fica de fora só o 4,
o botão de mudo, que é o menos útil para quem conduz a reza.

**E o vazio de 24 mm, que era o meu próprio defeito.** A primeira volta pôs o
QR em 42mm e sobraram **24 milímetros de nada** no pé do cartão — exatamente o
que eu tinha acabado de apontar no folheto do ChatGPT, meia folha vazia. Os
24mm foram para o **código**, que é a razão de o cartão existir: **57mm**,
lidos a meio braço e com folga contra o reflexo do papel na mesa. Sobra medida
depois: 2mm antes do rodapé.

**Duas provas novas no `gerar-display.mjs`**, e as duas sabem falhar: na forma
R os quatro nussachim TÊM de aparecer, e a nota do minyan NÃO pode aparecer.
Sem elas, um dia alguém "unifica" as formas e a R vira a D calada.

**Só o português foi gravado**, a pedido dele. As outras 7 saem com
`node gerar-display.mjs R` — a tabela já tem as 8, que é a regra 6.

**O folheto do enlutado (Chevra Kadisha) ainda não existe.** É o outro metade
da ideia dele, e fica para depois de ele ver este.


## A frase do alto, e o cartão discreto (14/09)

Vendo os oito papéis lado a lado ele decidiu duas coisas: **"o melhor é o A4 de
parede"** e **"só mudaria o texto de cima"**, propondo *"Um app que ensina a
falar o Kadish, para quem não lê ou sabe hebraico"* — com um *"(pode
melhorar)"* junto.

**A ideia dele é a que vale, e é maior do que parece.** A frase de antes
DESCREVIA o app ("um app para ensinar a falar o Kadish, palavra por palavra,
com a voz do rabino"). A dele responde a pergunta de quem está parado na frente
do cartaz: **isto é para mim?**

Levei seis redações à tela dele, desenhadas no papel de verdade — a prática que
funciona aqui desde 09/09. Ele escolheu a que fala COM a pessoa:

> **"Você não precisa saber hebraico para dizer o Kadish. Este app ensina,
> palavra por palavra."**

O que trava quem não lê hebraico não é falta de informação, é **vergonha**, e
essa é a única das seis que tira o peso na primeira palavra. Custou uma coisa,
e fica dito: saiu o *"com a voz do rabino"*, que é o sinal de que a gravação é
de um rabino de verdade e não voz de computador. Se um dia ele quiser de volta,
a redação 3 era `Para quem não lê hebraico: o Kadish palavra por palavra, na
voz do rabino.`

**Na frase dele havia um tropeço de português, e apontá-lo era parte do
trabalho:** depois de "não", o certo é "nem", não "ou". E "lê ou sabe" diz duas
vezes a mesma coisa.

**O HEBRAICO NÃO É A TRADUÇÃO LITERAL, de propósito.** "Você não precisa saber
hebraico", dito EM hebraico a quem lê hebraico, é um absurdo. O que trava a
pessoa ali é outra coisa e é verdadeira: ler o aramaico do Kadish, com nikud,
em voz alta. Então a frase mudou de ALVO, não de sentido —
`אין צורך לדעת לקרוא כדי לומר קדיש`. Isto é uma decisão de conteúdo que eu tomei
sozinho e que **está esperando o olho dele**; se ele preferir, o hebraico volta
à frase antiga.

**A frase é compartilhada, e isso foi dito a ele antes de ele escolher:** o
campo `sub` do `textos-impressos.js` serve o A4 E os cartões A–E. Trocar num
lugar troca em todos — que é a razão de o arquivo existir. Os 48 cartões e os 8
panfletos foram regravados.

### A forma S — "um formato discreto em 10 × 15"

Ele, em seguida: *"quero esse texto num formato discreto em 10x15"*. Mesmo
conteúdo do A4; o que muda é o **volume da voz**.

**"Discreto" não é gosto meu — é a palavra dele, e ele já a usou duas vezes
neste projeto** (o convite da dedicatória, em 26/08 e 01/09). Das duas vezes
significou a mesma coisa: sem caixa-alta, sem caixa em volta, sem risco, peso
leve. Então aqui:

- **a nota do minyan perde a CAIXA** (fundo, borda e barra de latão) e vira uma
  linha calada no pé. A frase é a mesma, palavra por palavra;
- os dois títulos das colunas perdem o negrito e ganham espaçamento;
- **o QR perde a moldura E o quadrado branco.**

**O quadrado branco era a coisa mais berrante do cartão** — o oposto exato do
que ele pediu. Tirá-lo não foi ousadia: **o fundo do próprio `qr/kadish.svg` já
é o pergaminho (`#f4ede0`)**, então o branco vinha só do CSS e o código estava
sendo posto num papel que não é o dele. Medido antes de ficar: lido de dentro
do PDF a **120, 150, 200 e 300 dpi**, e devolve o endereço nas quatro. (Isso é
uma câmera de software num PDF; a prova final continua sendo uma folha impressa
e um telefone de verdade.)

**O verso em hebraico não entra na S.** O A4 o tem porque vai na parede; num
cartão que fica deitado numa mesa isso é a pergunta de respeito ao texto
sagrado que já ficou anotada na forma C — e ela é do rabino, não minha.

**O folheto do enlutado (Chevra Kadisha) continua não existindo.** É a outra
metade da ideia dele de 13/09.


## Os oito passos, escritos por ele (14/09)

Ele ditou o miolo do A4: *"vamos por partes"* — título, a frase, o QR, as
instruções de instalar, **oito passos numerados** e a nota do minyan. E fechou
com *"pode melhorar, mas deve conter ao menos isso"*.

**A mudança é estrutural e é dele.** O papel tinha DUAS listas lado a lado:
"Como usar" (3 passos) e "O que o app faz" (5 itens). Ele reescreveu isso como
**uma sequência só**, com os recursos virando os passos 5 a 8. Está certo:
ninguém lê uma lista de recursos, mas todo mundo segue um número depois do
outro. As duas colunas continuam existindo, mas agora são **metades da mesma
lista** — e a partida é `Math.ceil(n/2)`, calculada, nunca um 4 escrito à mão.

**Duas coisas do texto dele que eu mudei, e as duas estão ditas a ele:**

1. **O passo 6 dizia "palavra por palavra".** O Modo Treino por PALAVRA não tem
   botão na tela desde 26/08, por pedido dele mesmo (*"só por verso por
   enquanto"*) — só se chega lá por `?treino=palavra` no endereço. Prometer no
   papel o que a tela não oferece é o pior tipo de erro num papel que vai à
   parede. Ficou **"verso a verso"**. Se ele quiser a promessa de volta, o
   caminho por palavra está inteiro e testado: é devolver os dois botões ao
   `treino-banner`.
2. **O passo 2 ganhou um "se quiser".** Instalar é opcional — o app funciona no
   navegador —, e um passo numerado sem essa palavra soa como obrigação.

**A frase do minyan é dele, outra vez**, agora com a explicação entre
parênteses: *"O Kadish exige minyan (dez homens adultos rezando juntos) e é
recitado de pé."* Mantive a segunda frase (*"Deve ser recitado normalmente numa
sinagoga durante o período de luto"*), porque ele disse "ao menos isso" — mas
ela é dele e sai num toque se ele quiser.

### O erro de medida desta rodada, e ele é do mesmo tipo de sempre

Os oito passos empurraram o A4 para **duas páginas**. Fui medir e a minha conta
disse que sobravam **60px**. As duas coisas não podiam ser verdade, e quem
mentia era eu:

> eu media se o conteúdo passava da `.folha`, que na TELA tem 297mm. **Na
> impressão a folha perde os 24mm da margem do `@page` — a área útil é 273mm.**

Medi contra a caixa errada. Quem estava certo era o **contador de páginas do
PDF**, que é o único que vê o papel. É a mesma família da caixa do glifo
(10/09), do `scrollHeight` do cartão (11/09) e do certificado do proxy (13/09):
*medir a coisa certa não é medir com cuidado — é escolher a pergunta certa.*

O conserto tirou 16mm de onde não doía, e **o QR desceu de 80 para 74mm** — o
mesmo número já tinha descido de 88 para 80 em 10/09, pelo mesmo motivo e
também acusado pela checagem.

**E o texto encostava na borda direita do papel** (2px de folga contra 35px na
esquerda): na impressão a `.folha` fica com `padding: 0`, então a coluna da
direita terminava rente ao pergaminho. Não transbordava — lia-se como corte.
Agora são 4mm de cada lado.

### A checagem mudou de alvo, e ficou mais exigente

O `gerar-panfleto.mjs` contava `#oque li` e exigia 5. Essa lista deixou de
existir no papel. Agora ele cobra que os **oito passos estejam na folha** e que
a numeração vá de **1 a 8 sem buraco** — que é exatamente o que quebra quando
alguém parte a lista em duas colunas com um número escrito à mão. Antes ele nem
olhava os passos; é mais do que era, não menos.

### As fichas de 10 × 15 seguiram, e três reprovaram primeiro

D, E e S transbordaram (19px, 16px e **103px** da borda de baixo) porque
passaram a mostrar os 8 passos **e** os 5 itens antigos — 13 linhas onde cabiam
8. O conserto não foi apertar a letra: foi **parar de dizer duas vezes a mesma
coisa**. As três mostram agora a mesma lista única do A4.

**O campo `oque` continua na tabela**, e não é sobra: a forma **R**, o cartão do
rabino, é a única que ainda o usa — ali a pergunta não é "como uso?", é "o que
este app tem?".

A forma **B** ficou a melhor das fichas nesta virada: os oito passos numa
coluna só, grandes, com o código em cima.

**Sete fichas reprovaram nas outras línguas, e o português não avisava.** Rodar
só em `pt` deu verde nas sete formas; nas 8 línguas caíram a **S** em francês,
italiano e alemão (13px cada) e a **B** em inglês, francês, alemão e russo (9,
9, **24** e 9px). O alemão é o pior caso deste conjunto — é sempre por ele que
o número se decide. Os dois códigos encolheram (S: 40→37mm · B: 46→40mm) e o
espaço ENTRE os passos apertou; **a letra não**, porque nestas duas fichas o
texto é o conteúdo e o código já é o maior elemento.

A lição prática: **uma medida em português não prova nada sobre as outras
sete.** Rodar `node gerar-display.mjs <forma>` sem língua é o que vale antes de
dar por feito.

**E uma armadilha do meu jeito de trabalhar, não do projeto:** a primeira
rodada em segundo plano foi por `| tail -8`, e o arquivo guardou só as últimas
oito linhas. O rodapé dizia "7 cartões com problema" e eu só via dois. O total
salvou a leitura — sem ele eu teria consertado dois e dado por feito. Um
resumo que não bate com o detalhe é para acreditar no resumo e ir procurar o
resto.


## O lançamento só no Brasil, e por que é uma CHAVE (14/09, v59)

Ele: *"quero manter salvo o que já fizemos em outra pasta e criar o mesmo app
apenas em português — decidimos lançar somente em português a 1 versão"*. E o
motivo, que é o que decide tudo: *"finalizar as traduções e transliterações e
testar primeiro no brasil e trazer mudanças vindas dos usuários"*.

**As 7 línguas VOLTAM. Por isso não há app separado.** Copiar o projeto para
uma pasta "só em português" custaria **284 arquivos duplicados** e **19
checagens rodando em dois lugares** — e um dia alguém teria de juntar as duas
metades de volta. É a lição mais repetida deste arquivo (*duas contas para a
mesma pergunta*) no tamanho máximo possível.

E o que se ganharia, medido no Kadish mais pesado:

| | |
|---|---|
| o áudio do rabino | **1.901 KB** — igual em qualquer língua |
| hoje, com as 8 | 2.444 KB |
| só em português | 2.305 KB |
| **economia** | **139 KB — 5,7%** |

O peso do app é a voz do rabino. As outras sete línguas custam menos de um
vigésimo do que a pessoa baixa.

**O que fica guardado, e onde.** O ramo **`guardado-8-linguas`** no GitHub,
congelado no estado de 14/09. (Tentei uma etiqueta primeiro — `git tag` — e o
GitHub recusou com **403**: este acesso empurra ramos, não etiquetas. O ramo faz
o mesmo trabalho.) **Não** se copiou nada para pasta nenhuma: uma pasta é o que
envelhece calada.

### A chave, e o que ela NÃO desliga

`const SO_PORTUGUES = true` no `engine.html`. Ela faz três coisas:

1. sem `?lang=`, a língua é português;
2. **o que estava guardado no aparelho deixa de valer** — senão quem tinha
   escolhido inglês semanas atrás abriria o "lançamento só em português" em
   inglês, e nada acusaria;
3. **as DUAS portas da língua somem juntas** — a do alto e a dos Ajustes. Some
   com `hidden`, nunca apagando do HTML: o `applyI18n` continua preenchendo os
   rótulos e o `testar-linguas.mjs` continua conferindo que as chaves existem
   nas 8 tabelas. Apagar o HTML apagaria a checagem junto, calada.

**O `?lang=` continua valendo, e isso é o coração da decisão.** É por ele que as
checagens alcançam as 8 línguas enquanto elas estão sendo terminadas, e é por
ele que ele confere uma tradução pronta. Quem só reza nunca vê — nunca houve
link com `?lang=` em papel nenhum nosso. Estava escrito desde sempre que essa
porta existia "só para testar"; hoje ela é o que mantém as sete vivas.

Ligar as sete de volta é trocar uma palavra: `SO_PORTUGUES = false`.

### `testar-so-portugues.mjs`, e o erro que ela cometeu antes de funcionar

Cobra as cinco coisas acima e **sabe passar E sabe falhar**: com `--provar` ela
desliga a chave pelo caminho (reescrevendo a constante na resposta do servidor,
sem tocar no arquivo) e **exige que as duas portas VOLTEM**.

**E ela acusou três falhas que não existiam.** Eu tinha perguntado a língua ao
`document.documentElement.lang` — que é **`pt-BR` escrito fixo no HTML**, em
qualquer língua. A prova de que o app estava certo estava na linha ao lado: o
título vinha *"Mourner's Kaddish"*.

A pergunta certa não é a um atributo nem a uma variável: é **ao que está na
tela**. O título da reza tem texto próprio em cada uma das 8, então ele responde
sozinho — e responde pelo caminho de quem reza, não pelo de dentro. É a mesma
família da caixa do glifo (10/09), do `scrollHeight` (11/09), do certificado do
proxy (13/09) e da `.folha` de 297mm (14/09, hoje de manhã).

### O `hidden` que não escondeu, e foi para o ar (14/09, v60)

A v59 subiu **com o botão de idioma ainda na tela**, e a minha checagem tinha
dado VERDE. Ele viu e eu fui olhar.

```
atributo hidden : true      ← a checagem viu isto e disse "sumiu"
display         : flex      ← .lang-toggle{display:flex} ganha do [hidden]
altura na tela  : 38px
elementFromPoint: langCode  ← o dedo encontrava o botão
```

**O atributo `hidden` é só a folha do navegador dizendo `display:none`, e
QUALQUER regra do autor com `display` ganha dele.** A regra `.lang-toggle`
estava três linhas abaixo no mesmo arquivo.

O conserto é uma classe própria — `.escondido-pela-chave{display:none
!important}` — e não o atributo.

**E o erro da checagem é o de sempre, pela terceira vez no mesmo dia:** ela
perguntou *"o atributo está posto?"* em vez de *"está na tela?"*. A pergunta
certa já existia escrita neste projeto desde 10/09, no convite de instalar:
**quem está no ponto?** — `elementFromPoint`, que é o que o dedo encontra.
Agora é assim, e o defeito que foi ao ar é acusado por ela.

**Duas armadilhas a mais apareceram no conserto da própria checagem:**

1. **Ela passava pelo motivo errado na porta dos Ajustes.** O painel está
   FECHADO, então a linha da língua não está na tela de qualquer jeito — ela
   dava OK sem olhar nada. É a armadilha de 01/09 (*"o testar-linguas.mjs nunca
   abria o painel de Ajustes"*) repetida num arquivo escrito hoje.
2. **Abrir o painel quebrou a outra medida.** Com os Ajustes abertos, o painel
   COBRE a barra de cima e o `elementFromPoint` devolve o painel — a prova do
   `--provar` passou a dizer que o botão do alto não tinha voltado, quando ele
   estava lá, embaixo. **As duas portas vivem em momentos diferentes e têm de
   ser medidas em momentos diferentes:** a do alto com o painel fechado, a dos
   Ajustes com ele aberto.

## O fundo que nao saiu no papel, e o cartao do cemiterio (14/09)

Ele imprimiu e disse: *"as cores de fundo ficaram um pouco apagadas na
impressao, o que sugere"*. Eram **duas causas**, e a primeira e um defeito meu.

**1. As paginas nao pediam para o navegador manter a cor.** Nem o
`panfleto.html` nem o `display.html` tinham `print-color-adjust: exact`. **Todo
navegador DESCARTA cores de fundo ao imprimir, por padrao de fabrica**, para
economizar tinta. Entao, no caminho de quem aperta *Imprimir*, o fundo nao saiu
apagado — **saiu FORA**.

Mais um **caminho que nenhuma checagem visitava**, e com a mesma forma de
sempre: as provas daqui geram PDF com `printBackground: true`, entao nunca
passaram por onde ele passa. `canPlayType`, `temState`, a pagina que ninguem
rolava, e agora o papel que ninguem imprimiu.

**2. E um limite fisico, que nenhuma linha conserta.** Medida a tinta do
pergaminho: `#f4ede0` e **15% de tinta total** (C0 M3 Y8 K4). Na tela parece
creme porque a tela e iluminada por tras; no papel, que so reflete, quase some —
e impressora caseira sub-deposita tinta em area grande e chapada.

Levei **quatro forcas de fundo desenhadas lado a lado** (a pratica que funciona
aqui desde 09/09) e recomendei a 2. Ele pediu para gravar a **2** (`#ece0cb`) e a
**4** (branco) do A4 em portugues, para testar na impressora dele. Saem por
`node gerar-panfleto.mjs pt --fundo '#ece0cb' 2` — bandeira **so de prova**, que
grava com sufixo ao lado do definitivo. Quando ele escolher, o numero vai para o
CSS e a bandeira deixa de ser usada; os dois arquivos de teste saem.

**O QR perdeu o fundo proprio (`light=None` no SVG).** Ele carregava um
`#f4ede0` desenhado por dentro; com um cartao de outra cor, o codigo virava um
quadrado mais claro no meio — **duas contas para a mesma cor**. Agora o papel
decide. **O PNG FICA com fundo, e nao e incoerencia:** ele e imagem solta, sem
papel nenhum por tras, e transparente viraria codigo preto sobre preto no
primeiro visualizador de tema escuro. Cada um responde a SUA pergunta.
O codigo foi lido de volta de dentro dos 64 cartoes e dos 8 A4 depois da
mudanca, e devolve `https://kadish.app/` em todos.

### A forma M — o cartao da mao do enlutado, no cemiterio

E a outra metade da ideia dele de 13/09, que estava sem existir. O leitor e o
mais fragil de todos: alguem de casaco, com a familia em volta, que acabou de
enterrar uma pessoa. **Nao e a forma D com menos linhas**, e duas decisoes
explicam:

1. **TRES coisas, nao oito passos.** Ninguem ali le oito. E a terceira e a que
   decide — **o lembrete do yahrzeit**: daqui a onze meses ninguem vai lembrar de
   avisa-lo, e e o app que avisa. Escolhidas por POSICAO (0, 2, 3) do `oque`,
   nunca pelo texto. Fica de fora o [1] ("em 8 linguas", que nao diz nada a quem
   esta num cemiterio em Sao Paulo) e o [4], o botao de mudo.
2. **NAO leva o Kadish em hebraico.** Cartao de bolso vira cartao dobrado numa
   gaveta. E a mesma questao de respeito ao texto sagrado ja anotada nas formas
   C e E — **do rabino, nao minha**.

A nota do minyan fica, e calada (sem a caixa): e a unica das tres coisas que ele
precisa saber ANTES de tentar rezar sozinho em casa. Nenhuma frase e nova; o que
e meu e a ESCOLHA de quais entram, e ela espera o olho dele.

**Tres provas novas no `gerar-display.mjs`**, e elas sabem reprovar — provado
pondo o hebraico na M de proposito: ela acusou *"a forma M ganhou o Kadish em
hebraico"*, acusou o transbordo junto, e nao gravou nada. As tres guardam as tres
decisoes acima; sem elas, um dia alguem "unifica" as formas e a M vira a D calada.

**O cartao do tefilin continua nao existindo, e o bloqueio e nele:** o QR precisa
de um destino e o Google Form ainda nao foi criado. Ver a pendencia do tefilin.

## O folheto do cemiterio, e por que o corpo dele e texto DELE (14/09)

Ele: *"gostaria de criar um folheto para ser distribuido no cemiterio,
incentivando a pessoa a falar o kadish pelo ente querido"*. E a outra metade da
ideia de 13/09, finalmente feita — `cemiterio.html` + `gerar-cemiterio.mjs`.

**Por que isto NAO e a forma M do `display.html`, que eu tinha acabado de
fazer.** A M e um CARTAO: ela informa — aponte a camera, o app faz isto, o
Kadish pede dez. Este e um FOLHETO, e o verbo que ele usou e outro:
**INCENTIVAR**. Quem acabou de enterrar o pai nao precisa de instrucao; precisa
de um motivo para voltar amanha.

**E por isso o corpo do papel e texto DELE, e nao meu.** A regra 5 das
invioláveis proibe o modelo de escrever texto religioso — e aqui a proibicao nem
aperta, porque **o texto que incentiva ja existia e e dele**: as secoes da
pagina Aprender, escritas em 03/09, com `origem: "erez"`. As duas escolhidas:

### "Achei muito forcado" — e ele estava certo

A primeira volta pos DUAS faces com as duas secoes mais emocionais dele: a do
nome como ponte, e a dos dias dificeis (*"havera dias em que sera facil. E
havera dias em que sera dificil"*). Ele respondeu: *"achei muito forcado, pensei
em algo mais simples explicando o que e o kadish e o porque fazemos e o que voce
colocou na primeira pagina"*.

**A licao e sobre CONTEXTO, nao sobre o texto.** Cada uma daquelas secoes e boa
onde ele a escreveu — na pagina Aprender, para quem ja esta rezando ha semanas e
ESCOLHEU abrir e ler. Empilhadas num papel entregue na mao, no cemiterio, no
dia, elas empurram. **Incentivar nao e insistir.** Quem chega ali nao precisa
ser comovido — ja esta. Precisa saber o que e aquilo e por que se faz.

**Entao e UMA face so, e o miolo e UMA secao dele: a [1]**, *"Por que recitar o
Kadish por quem partiu?"*. Ela responde as duas perguntas dele numa so, e nessa
ordem: abre dizendo **o que o Kadish e** (*"uma das oracoes mais importantes da
tradicao judaica… escrito em aramaico… a palavra Kadish vem da raiz k-d-sh"*) e
fecha dizendo **por que se faz** (*"o enlutado transforma sua dor em uma
afirmacao de fe e de continuidade"*). E o paragrafo do meio e o que tira o peso:
*"ele nao fala sobre a morte"*.

O resto da pagina e o que ele mandou manter da primeira face: o nome, a frase do
alto, o codigo e o endereco — mais a nota do minyan, calada, no pe.

**O texto e LIDO do `aprender.json` em tempo de geracao, nunca copiado.** Se
fosse copiado, no dia em que ele corrigisse uma palavra na pagina Aprender o
papel continuaria dizendo a versao velha, calado — o mesmo defeito que obrigou o
`textos-impressos.js` a existir em 11/09, e aqui pior, porque o texto e dele e
ninguem notaria a divergencia. **A escolha de QUAL secao entra e minha, e so
isso; espera o olho dele.** As duas que sairam continuam inteiras na pagina
Aprender, e a versao de duas faces esta a um `git revert` de distancia.

**A5 (148 x 210 mm), uma face.** A5 e meia folha de A4: a grafica tira dois por
folha e cabe na mao de quem esta de casaco com a familia em volta. O A4 solto foi
justamente o que eu critiquei no folheto do ChatGPT em 13/09.

### As cinco provas, e a quinta e a que importa

O gerador nao grava nada se qualquer uma falhar: QR lido de dentro do PDF ·
uma pagina · 148x210mm exatos · nada passando da borda · e

> **o texto dele saiu no papel PALAVRA POR PALAVRA como esta no `aprender.json`.**

E a guarda do `testar-aprender.mjs` aplicada ao papel. **Provado que sabe
reprovar:** trocando UMA palavra do texto dele ("oracao" por "prece"), ela acusa
a secao pelo nome e nao grava nada.

**E ela pegou um erro meu antes de funcionar**, e e da familia de sempre: eu
comparava com `textContent`, que **cola os paragrafos sem espaco nenhum**
("…significativo.Nao e apenas…"), entao a comparacao falhava por uma diferenca
que nao existe no papel. O certo e `innerText`, que poe a quebra onde o bloco
termina — que e **o que o olho ve**. Medir a coisa certa, de novo.

Verde nas 8 linguas.

## A historia de Rabi Akiva entra no "por que dizemos" (15/09)

Ele mandou a historia de Rabi Akiva e o cobrador de impostos (Masechet Kala
Rabati) para entrar na pagina Aprender, e pediu: *"favor adaptar e me mostrar
antes de publicar"*. Entrou em **quatro secoes**, depois da primeira dele:
*Uma historia do Rabi Akiva* · *O que essa historia nos ensina sobre o Kadish?*
· *E por que o filho recita Kadish?* · *O Kadish e mais simples do que parece*.
O texto dele guardado em `fontes/aprender-pt-2026-09-15.txt`.

**"Adaptar" aqui foi so formato, nunca palavra.** O que eu fiz sozinho:
partir em secoes pelos proprios subtitulos dele, e tirar as marcas de negrito —
que ele mesmo dispensou (*"nao precisa dos negritos"*), e ainda bem: o corpo das
secoes passa por `esc()`, entao os `**` sairiam como asterisco na tela.

**As SEIS decisoes de conteudo foram todas dele**, levadas numa lista que ele
respondeu com uma palavra ("sim") e um numero:

1. **O titulo.** A primeira versao dele era *"Rabi Akiva e o homem negro como
   carvao"*. **Em portugues do Brasil isso le como RACA, nao como carbonizado** —
   e o homem da historia esta queimado, carregando a lenha da propria fogueira.
   Levei tres redacoes; ele escolheu **"Uma historia do Rabi Akiva"**. No corpo,
   "negro como carvao" virou **"queimado como carvao"**.
2. **A transliteracao** passou a ser a do app: `Yehê shemê raba mevarách lealám
   ul'almei almayá`, e nao a grafia inglesa `Yehei Shemei Rabbah Mevorach`.
   Regra 7 — a portuguesa e a original. Quem le a pagina abre o Kadish a um
   toque; duas grafias da mesma frase no mesmo app e o defeito de sempre.
3. **A traducao** idem: *"abençoado para sempre e para toda eternidade"*, que e
   a dos 8 sync, no lugar de *"bendito para todo o sempre"*.
4. **D'us virou Deus**, que e como as outras secoes dele na mesma pagina escrevem.
5. **"dez homens judeus" virou "dez homens adultos"** — a frase dele, ja aprovada
   e impressa em todos os papeis. "Adultos" e a palavra que importa.
6. **Saiu da secao 1 o paragrafo** *"E ha algo especialmente profundo no Kadish:
   ele nao fala sobre a morte."*, porque a secao nova diz o mesmo com a historia
   atras. **CUSTO REAL, e ele precisa saber:** a secao 1 e a que o folheto do
   cemiterio imprime, entao **o folheto perdeu essa linha** (90 palavras agora,
   em 5 paragrafos). O paragrafo saiu tambem das outras 7 linguas — senao elas
   diriam o que o portugues nao diz mais.

### As 7 linguas, e por que elas nao podiam esperar

A checagem ficou **vermelha** assim que as quatro secoes entraram: elas so
existiam em portugues. Regra 6, e a regra 3 proibe afrouxar. Entao foram
traduzidas na mesma rodada, como as outras seis secoes dele ja eram.

**As frases liturgicas dentro do texto NAO foram traduzidas por mim.** Saem dos
nossos `sync/*.json`, lingua por lingua: a traducao dos versos (que ja existe nas
8) e, onde ha fonte humana, a transliteracao por lingua. No **alemao** ela cai no
portugues (nao ha fonte, como manda a regra 7) e no **hebraico** usa-se o proprio
hebraico, que e o que faz sentido. Medido depois: 12 secoes nas 8 linguas, sem
erro de console.

### A checagem mudou de forma, e ficou mais exigente

Era **um** arquivo-fonte comparado de ponta a ponta. Agora sao **dois**, e a
ordem da PAGINA nao e a ordem dos arquivos — colar os dois e comparar acusaria
uma diferenca que nao existe. Entao cada secao dele e casada com o SEU bloco,
pelo titulo, e comparada palavra por palavra (1.549 palavras). Antes uma secao
podia ser reordenada sem ninguem ver; agora nao.

**E uma das linhas novas eu escrevi errada, e e o erro que este arquivo mais
registra.** Ela perguntava se sobrava bloco sem secao — e **nunca poderia ficar
vermelha**, porque os blocos sao recortados pelos titulos das proprias secoes:
um bloco orfao simplesmente nao era recortado. Uma checagem que so sabe passar
nao mede nada, do mesmo jeito que a que so sabe reprovar (o vigia de 13/09).
Trocada pela pergunta do TOTAL: *tudo o que esta escrito nos arquivos-fonte
aparece na pagina?* **Provado que sabe falhar** — renomeando um titulo, ela
acusa: *"os arquivos tem 1549 palavras e a pagina cobre 1087"*.

E a comparacao palavra por palavra pegou um erro meu antes de eu ver: eu tinha
montado o portugues das secoes ANTES de consertar umas aspas tortas no
arquivo-fonte, e ela apontou a palavra exata.

## "O app nao esta abrindo" — e nao era o app (14/09)

Ele, depois da v61: *"o app do kadish nao esta abrindo no iphone (demorou e deu
mensagem, essa conexao nao e segura), via chrome esta funcionando"*, e em
seguida *"no safari nao esta abrindo tambem, **foi alguma coisa na ultima
versao**"*, e depois *"nao esta abrindo no iphone nem no computador"*.

**Nao era nenhuma versao.** Era a rede da casa dele: o provedor dela nao
conhecia o `kadish.app`, que tem quatro dias de vida. No 3G da operadora o app
abriu na hora.

**Por que isso PARECE defeito de segurança, e nao "site nao encontrado".** Todo
endereco terminado em `.app` e obrigado a ter HTTPS valido — a regra vem escrita
dentro dos navegadores, e ali **nao existe o botao "continuar assim mesmo"**.
Quando um provedor nao conhece um endereco e devolve uma pagina propria no
lugar, essa pagina vem com o certificado DELE. O navegador recusa na hora e diz
exatamente *"esta conexao nao e segura"*. A mensagem fala de certificado e a
causa e DNS.

E explica os dois fatos que pareciam contraditorios: a `apple.com` abria (esta na
memoria de todo provedor ha vinte anos) e falhava no iPhone **e** no computador
(os dois na mesma rede).

### O instrumento que enxergava, e ele existia o tempo todo

Neste contêiner `curl` e soquete cru sao cegos para fora — o proxy responde no
lugar e assina um certificado da Anthropic (regra de 13/09). **Mas as
ferramentas do GitHub (MCP) NAO passam por esse proxy.** Foram elas que deram a
primeira medida de verdade da rodada: a publicacao do site (`pages build and
deployment`) **com sucesso**, no commit mais novo, tres horas antes da queixa.
Dali em diante ficou provado que o que publicamos estava inteiro.

**Para qualquer pergunta sobre o repositorio ou sobre a publicacao do site,
usar as ferramentas do GitHub — nunca `curl`.**

### Dois erros de metodo meus nesta rodada, e os dois sao dos caros

1. **Dei a ele um teste que nao podia dizer nada.** Mandei abrir o endereco
   antigo (`erezchalom-a18y.github.io/tefila-kadish/`) para separar "e o codigo"
   de "e o certificado". **Com um dominio proprio configurado, o GitHub Pages
   REDIRECIONA o endereco antigo para o novo** — os dois terminam no mesmo
   certificado. *"Tambem nao abre"* era a unica resposta possivel.
   E o mesmo defeito do vigia de 13/09: **uma checagem que so sabe reprovar nao
   mede nada.** Antes de mandar um teste, perguntar o que cada uma das duas
   respostas provaria — se as duas levam ao mesmo lugar, o teste nao existe.

2. **Mandei ele APAGAR o dominio proprio antes de ver a tela do GitHub.** A
   ideia era pôr o app no ar de volta no endereco antigo. A foto mostrou que
   estava tudo certo: *"Your site is live at https://kadish.app/"*, **✓ DNS check
   successful**, e o **Enforce HTTPS marcado e ativo** — que e a prova de que o
   certificado existe, porque sem certificado o GitHub deixa essa caixinha cinza
   e travada. Seguir o meu conselho teria quebrado uma configuracao boa.
   **A medida que faltava era uma foto, e eu recomendei a acao antes de pedi-la.**

### A ordem certa quando ele disser "o app nao abre"

1. **A foto de GitHub → Settings → Pages.** Responde de uma vez se o site esta
   publicado, se o DNS confere e se ha certificado. Antes disso, nao mexer em
   nada — e nunca tocar no "Remove" nem no "Unpublish site".
2. **3G contra Wi-Fi, no mesmo telefone.** Separa a rede dele do resto do mundo
   em dez segundos.
3. **Alguem de outra cidade abrindo o endereco.** E a resposta definitiva para
   "esta no ar ou nao".

Só depois disso a pergunta passa a ser sobre o nosso codigo.

### E o que isto diz sobre o PAPEL

Se a rede da casa dele nao conhecia o `kadish.app`, a de outras pessoas tambem
nao vai conhecer por alguns dias — e quem apontar a camera vai bater na mesma
parede, com uma mensagem que assusta e sem botao para seguir. **E mais um motivo
para nao imprimir e pendurar os panfletos ainda**, ao lado do que ja estava
escrito em 10/09. Isso se resolve sozinho conforme as memorias dos provedores
expiram; o jeito de saber e ele pedir a duas ou tres pessoas de redes diferentes
para abrir o endereco.

## "Deixar yatom e derabanan, dando destaque para grande e pequeno" (14/09, v61)

Ele viu a barra e mandou isto. É a decisão certa e vale escrever o porquê: o
nome hebraico **fica** — é como a comunidade chama e é o que o rabino diz em voz
alta —, mas quem abre este app acabou de ser convidado com *"você não precisa
saber hebraico"*, e YATOM/DERABANAN não dizem nada a ele. **"pequeno" e "grande"
dizem.**

Então a hierarquia inverteu: o tamanho ficou reto (sem itálico), opaco e em
negrito; o nome recuou meio tom. A caixa diferente (NOME em maiúscula, tamanho
em minúscula) já separa os dois, e o `·` saiu junto. A barra continua com 204px
no telefone e a página não passou a rolar de lado.

**E os DOIS tamanhos aparecem agora**, não só o do botão aceso. Estava escrito
no código, por mim, que mostrar os dois punha *"duas legendas competindo"* —
estava errado pelo motivo mais simples: **com um só não há COMPARAÇÃO**, e
comparar é a única coisa que essa palavra serve para fazer. Quem lê "pequeno"
sozinho não fica sabendo que o outro é maior.

**Um defeito achado no caminho: a tabela dos tamanhos só tinha 6 línguas.**
Faltavam **italiano e alemão**, e o `|| sizeLabels.pt` fazia um leitor italiano
ver **"pequeno"** no alto da tela. É a família do *"Voz do dispositivo"* de
01/09 — a chave que falta não dá erro, cai no português e ninguém vê. E o
`testar-linguas.mjs` **não pegava**, porque esta tabela é uma lista solta dentro
de uma função e **não passa pelo `applyI18n`**, que é onde aquela checagem olha.

### E eu quebrei a troca de Kadish, exatamente como em 30/08

Ao trocar `const size` por `tamanhos`, ficou uma linha órfã lá embaixo:

```js
showToast(title + ' · ' + size);   // size já não existia
```

**`size is not defined`**, dentro do ouvinte do botão. Morre calado, o rótulo
troca e o Kadish não troca — **é o `temState` de 30/08 na letra**. Duas
checagens ficaram vermelhas pelo mesmo erro: o `checar-trocas.mjs` (que nasceu
daquele dia e existe para isto) e o `testar-linguas.mjs`, que cobra "nenhum erro
de console".

A lição não é "renomear com cuidado" — é que **um erro dentro de um ouvinte não
aparece em lugar nenhum**, e a única defesa é uma checagem que clique no botão e
olhe o console. Ela existe. Funcionou.

## A tela de rezar virou a transliteração sozinha (25/10, v64)

Ele: *"de início sempre deve começar como somente transliterado grande em fonte
bonita e fácil de ler (retire o hebraico e a tradução) e quero que onde está a
frase o kadish exige minyan.. incluir 3 botões com as opções de texto:
hebraico - transliterado - português"*. E, depois de ver as telas desenhadas:
*"alterar pequeno/grande para PEQUENO-yatom . GRANDE-derabanan"*, *"e se quando
der o play fecha o menu de cima?"* e *"quando pausa por mais de 10 segundos ou
o kadish parar voltar para tela completa"*.

Cinco coisas numa versão. **O cabeçalho enxuto NÃO entrou** — fica para a v65,
por decisão combinada: uma mudança de comportamento por versão é a regra de
30/08, e aqui já são cinco.

**1. A letra.** `Carlito`, reta, da esquerda para a direita. A Cormorant
Garamond itálica era bonita e não era fácil: nasceu para texto corrido de
livro, com hastes finas, e esta linha não é para ler com o olho — é para ler em
voz alta, letra a letra, por quem não conhece a palavra. Carlito é o clone
livre e metricamente igual da Calibri, que foi a que **ele** pediu por nome
("tente outras opções como calibri"); está no Google Fonts, então não depende
de o aparelho ter a Calibri. O `direction: rtl` da transliteração existia por
UM motivo — alinhar com o hebraico de cima —, e sem o hebraico esse motivo não
existe: `body.heb-hidden .translit` passa a fluir para a direita.

**2. "Grande" vem de ESTAR SOZINHA, nunca de um estado "Destaque".** Esta é a
decisão de código que mais importa da rodada. O caminho óbvio era pôr
`tr: 'focus'` no padrão — e aí o primeiro toque no filtro "Português" traria o
português a **45% de opacidade e 0,86 do tamanho**, apagado, sem ninguém ter
pedido. A regra ficou escrita sobre `body.heb-hidden.pt-hidden`, que responde a
pergunta certa — *há mais alguma coisa na tela?* — e se desfaz sozinha no
instante em que outra camada entra. Os números são os mesmos do `focus-tr`, de
propósito: é o tamanho que ele aprovou.

**3. Os três filtros, na vaga da nota do minyan.** Ele escolheu "os botões no
lugar dela". **A frase do minyan não se perdeu** — é texto dele (v50), continua
inteira no painel da ℹ e na página Aprender, que são os dois lugares onde já
estava quando ele pediu a terceira cópia. O que saiu da tela de rezar foi a
cópia. Medido: a nota custava 85px nessa vaga, os filtros custam 30px, e o
primeiro verso **subiu** (44% aos versos no iPhone SE em pé, contra 41% na v63).

Os rótulos são as chaves `layer_hebrew` · `layer_translit` · `layer_translation`,
que já existiam nas 8 desde a fita de 02/09: **zero texto novo**, e por isso a
regra 6 nem entra. O filtro é um interruptor (aceso = não-oculto; tocar alterna
entre `normal` e `hidden`) e lê o MESMO `estadoCamada` do ⚙ — uma conta só. **O
último aceso não apaga**: sem isso um toque deixa a tela em branco e quem está
rezando não tem mais texto em que tocar para desfazer.

**Sem caixa-alta, e isso foi medido.** As duas fitas do alto são maiúsculas
porque os rótulos delas são curtos. Aqui as palavras são longas:
"Transliteração", "Traslitterazione", "Транслитерация". Com caixa-alta e
espaçamento a fila somava **346 a 358px** nas línguas latinas contra **299px**
úteis de um iPhone SE — quebrava em duas linhas e o primeiro verso descia 12px
abaixo de onde estava na v63. Sem caixa-alta o pior caso é **255px** (italiano)
e os 8 cabem numa linha.

**4. `PEQUENO-yatom` · `GRANDE-derabanan`.** É a inversão de 14/09 levada à
ORDEM, não só ao peso. O hífen está no HTML e não num `::before`, porque no
celular deitado o nome hebraico sai da tela e o hífen ficaria órfão atrás do
PEQUENO. E a regra do deitado **inverteu junto**: até a v63 saía dali o tamanho
e ficava o nome; agora sai o nome e fica o tamanho, senão o botão leria
"-yatom".

**5. O cabeçalho fecha no play.** Fecham os CONTROLES; ficam a identidade e a
dedicatória, que são a reza e não ajuste. No lugar das duas fitas aparece uma
linha de leitura — "Chabad · Kadish do Enlutado" — que é também o jeito de
voltar. **Ela não traz texto novo**: o nome da tradição sai do botão aceso e o
título do `.prayer-title`, já traduzido nas 8. Medido num iPhone 15: **4 versos
na primeira tela parado, 7 tocando.**

> **A armadilha, e é a razão de o `checar-cabecalho.mjs` existir:** o relógio
> dos 10 segundos é armado na PAUSA. Sem desarmá-lo no play, quem pausa, pensa
> três segundos e volta a rezar vê o cabeçalho abrir sozinho no meio da reza,
> sete segundos depois, sem nada na tela explicando por quê.

### Cinco defeitos apareceram fazendo isto, e nenhum era do que eu estava fazendo

1. **A armadilha do `const` em TDZ, pela TERCEIRA vez.** `desenharVersos()` roda
   antes do bloco das camadas, e os filtros precisam do `CAMADAS` para se
   pintarem: `Cannot access 'CAMADAS' before initialization`, e a exceção
   derrubava o resto do script. O CLAUDE.md escreveu em 04/09 o que fazer na
   terceira — *"o conserto certo é mover as tabelas para o topo do script, não
   repetir o remendo"* — e foi o que se fez: `CAMADAS`, `CICLO_CAMADA` e
   `estadoCamada` subiram para junto do primeiro que os lê. As funções ficaram
   onde estavam.

2. **As três portas continuavam na tela durante a reza, e a checagem dava
   verde.** `body.cabecalho-fechado .learn-row` empatava em peso com
   `body:not(.modo-treino) .learn-row{display:flex!important}`, que mora mais
   abaixo — e **no empate, quem vem depois ganha** (a lição de 27/08 e de
   09/09, agora pela terceira vez). Eu só vi numa FOTO. A checagem não pegou
   porque a lista dela não incluía as portas: *a lista do que tem de sumir é a
   lista inteira, não a dos que eu lembrei.* Consertados os dois — a classe vai
   repetida (`.cabecalho-fechado.cabecalho-fechado`), que sobe o peso sem
   depender de onde o bloco está escrito.

3. **O ajuste "No Modo Treino mostrar" ficou morto, e ninguém veria.** Até a
   v63 as regras dele só sabiam ESCONDER, e isso bastava porque o app abria com
   as três camadas na tela. Com o padrão novo o `heb-hidden` global já tinha
   escondido tudo, e as três opções deixaram de mudar um pixel — **três botões
   na tela que não fazem nada é a tela mentindo**. Quem acusou foram três linhas
   do `testar-treino.mjs`. Conserto: dentro do Treino esse ajuste manda sozinho
   (as regras também sabem mostrar), e o padrão dele acompanhou o do app. Não
   são duas contas para a mesma pergunta — são duas telas, e o botão aceso diz
   qual vale. **Fica dito a ele:** hoje há dois controles para "o que aparece na
   tela", e simplificar isso é decisão dele, não minha.

4. **Deitado, o Kadish caiu para 29%.** Os filtros ocupam a vaga da nota do
   minyan, e deitado a nota **sai** desde 10/09. O `testar-telas.mjs` reprovou
   as quatro medidas deitadas pelo nome. Agora os filtros saem dali também,
   pela mesma razão que já tira o cartão, as três portas e a faixa do título:
   quem vira o telefone de lado quer LER. As três camadas continuam no ⚙.

5. **Em alemão o padrão novo daria a TELA EM BRANCO.** O alemão não tem
   transliteração própria (decisão dele, 21/08) e o padrão da v64 oculta as
   outras duas. **Cada decisão está certa sozinha**; juntas, deixariam quem lê
   alemão sem uma linha de texto, e nada daria erro. Existe agora a
   `garantirAlgoNaTela()`: se a única camada acesa for uma que aquela língua não
   tem, o hebraico volta. E o filtro da transliteração não aparece em alemão.

### As checagens: duas mudaram de pergunta, e uma nasceu

**`testar-camadas.mjs` voltou a ser o que nasceu sendo.** Ela nasceu em 02/09
perguntando *"os dois dizem a mesma coisa?"* e perdeu a pergunta em 04/09,
quando a fita do alto saiu e sobrou uma conta só. Com os filtros há dois lugares
outra vez, e agora ela cobra **nos dois sentidos**: tocar no filtro move o ⚙,
tocar no ⚙ move o filtro. Mais: que o último aceso não apague, que **haja ao
menos uma linha de texto na tela nas 8 línguas**, e que a transliteração sozinha
seja MAIOR do que quando divide a tela — se alguém reescrever isso como
`focus-tr`, a primeira metade continua passando e esta segunda pega.

**Provado que sabe reprovar**, três vezes: tirando a trava do último aceso ela
acusa 1; tirando a guarda do alemão acusa 2 (incluindo "A TELA ESTA EM BRANCO");
voltando o padrão de 09/09 acusa 13.

**E ela cometeu o erro da v60 num arquivo escrito hoje:** lia os filtros com o
painel de Ajustes ABERTO, e o painel cobre a tela, então o `elementFromPoint`
devolvia o painel — as 8 línguas acusadas de não ter filtro nenhum, com os três
filtros perfeitamente visíveis embaixo. *As duas portas vivem em momentos
diferentes e têm de ser medidas em momentos diferentes.*

**`checar-cabecalho.mjs`** é nova e está no workflow. Sete perguntas, e a que
importa é a quinta: pausa 3s → play → espera 11s → o cabeçalho tem de continuar
FECHADO. O `--provar` **acrescenta uma rodada**, nunca troca o veredito: planta
a versão ingênua do código por fora (trocando o texto do engine.html no
caminho, sem tocar no arquivo) e exige que o cabeçalho abra sozinho. *Um
`--provar` que dispensa o resto da checagem é um `--provar` que esconde
defeito.*

**E ela também errou a medida antes de funcionar, na família de sempre:** eu
perguntei por `window.state`. Um `const` no topo de um `<script>` clássico entra
no escopo lexical global — dá para ler o nome, e **não** aparece como
propriedade do `window`. Ela acusou duas falhas que não existiam: o app estava
tocando e fechando o cabeçalho direito.

**A PRIMEIRA PROVA DO DEFEITO PLANTADO FALHOU, e o app é que estava certo.** O
`--provar` tirava só o `cancelarReabertura()` do play — e não produzia defeito
nenhum, porque o app se defende em DOIS lugares: desarma o relógio no play *e*
pergunta de novo, na hora de disparar, se a reza voltou. Para provar que a
pergunta mede algo, o defeito plantado tem de ser um defeito de verdade: agora
são duas trocas, e a prova fica vermelha.

### Mais duas checagens tiveram de passar pela porta da frente

Nenhuma das duas afrouxou; as duas passaram a fazer o que a PESSOA faz.

- **`testar-portugues.mjs`** lia a linha das glosas direto da tela — e com o app
  abrindo só com a transliteração ela lia `"undefined"` nos 8. Agora ela ACENDE
  as três camadas antes de ler, e acende **pelos três filtros**, não por dentro:
  se os filtros quebrarem, esta checagem fica vermelha junto.
- **`checar-trocas.mjs`** troca de Kadish **com o áudio tocando** — e aí o
  cabeçalho está fechado e os botões não estão na tela: `TimeoutError` em todos
  os cliques. Agora ela toca na linha da identidade primeiro, que é exatamente o
  que quem está rezando faz. **A consequência real, e ele precisa saber:** no
  meio da reza, trocar de Kadish passou a custar **dois toques** em vez de um —
  o primeiro abre o cabeçalho. Foi a troca que ele pediu.

### O que fica para a v65

O cabeçalho enxuto, que ele já viu desenhado: `Chabad ▾` abrindo na própria
linha com `TRADIÇÃO / NUSSACH`, o `Reza|Treino` e o 🔊⚙ℹ subindo para essa
linha, e as três portas indo para dentro do ℹ. **A tela de rezar da v64 e da
v65 é a MESMA** — as duas versões só diferem na tela de preparação.

## O tema Escuro volta, azul e dourado (18/11, v74)

Ele fez um flyer do app e gostou das cores e do formato dos seletores:
*"diferencia os menus e botoes do texto"*. Decidiu que seria um TEMA, e nao o
padrao — o Pergaminho continua sendo o de quem abre o app — e que o
**PEQUENO-yatom / GRANDE-derabanan fica escrito como esta**.

- **Reaproveitou o lugar do "Escuro"**, que saiu da tela em 21/08 e cujo nome
  (`theme_dark`) ja estava nas 8 linguas: **zero texto novo**. O CSS antigo
  (marrom) foi trocado pelo azul `#14243f` com dourado `#e9b85c`.
- **E o mesmo desenho da v68, com a diferenca grande de proposito:** o corpo
  fica nas cores do azul (controles, barra do play, menu, paineis) e o bloco
  `body.theme-escuro #main, ... .dedicatoria-fixa` no FIM do `<style>` devolve
  as cores do creme `#f6efe2` a tudo o que e reza. A dedicatoria entra junto,
  porque e o comeco do Kadish (v68).
- **A leitura vai de ponta a ponta, sem margem azul dos lados.** A proposta do
  flyer era um cartao com margem; ficou de fora porque o `testar-dedicatoria`
  amostra a cor a 6px da borda e pergunta se e o fundo da leitura — com
  margem, a resposta seria "nao" e o conserto seria afrouxar a checagem. Os
  cantos de cima arredondados (22px) dizem "aqui comeca o cartao".
- **Contraste medido:** texto claro no azul 12,98:1 · inativo 10,20:1 · azul
  sobre o dourado aceso 8,48:1 · Kadish no creme 14,07:1 · `--text-faint` no
  creme 5,33:1 (no Pergaminho ele da 3,14:1).
- **A primeira foto pegou quatro acesos com letra clara sobre o dourado** — a
  velocidade da barra, a das Ajustes, a repeticao e o Treino aceso (que lia um
  `--brass-dark` que nao existe em tema nenhum e caia no marrom). Os quatro
  passaram a letra no azul.
- **Ficaram de fora, e cada um contraria uma decisao dele:** o "modo rezando"
  que esconde os controles no play (a v65 tirou exatamente isso: *"elimina-se
  assim a tela rezando"*), o logo no cabecalho (custa ~40px contra o piso de
  60% para o Kadish) e o menu de 4 itens com ⏮ ⏭ (as decisoes da v66).

As 20 checagens verdes antes e depois. Na rodada de depois, quatro deram
TIMEOUT de navegador (pagina que nao abriu em 30s, audio que nao chegou a
tocar) e ficaram verdes rodadas sozinhas, sem mudar nada — maquina carregada,
nao defeito. A `trava-sincronia` fica verde: nada disto toca no modulo SYNC.

## A dedicatoria do app (02/12, v75)

Ele: o app e *leilui nishmat* **Haim Chalom ben Tera z"l** — grafia hebraica
dada por ele: **חיים שלום בן תרה ז״ל**. E sobre onde: *"nao precisa aparecer
em todas as telas"*.

Nao e o "Em memoria de" (que e de QUEM REZA e mora no alto). E do proprio app,
entao ficou em dois lugares, e so neles:

1. **Depois do ultimo verso** (`#dedicatoriaApp`, `pintarDedicatoriaApp`), como
   a dedicatoria no fim de um livro. So na reza — o Treino a esconde. Nao custa
   um pixel do alto: o piso dos 60% nao e tocado.
2. **No fim do "O que e?"**, um trecho "Dedicatoria" (em `desenharSobre`).

Uma tabela so (`DEDICATORIA_APP`, `DEDICATORIA_APP_NOME`, `DEDICATORIA_APP_HEB`)
para os dois lugares: o nome nunca e escrito duas vezes. As 6 linguas alem de
pt e he sao rascunho de IA.

**A auditoria que ele pediu antes de publicar achou tres coisas, e as tres
foram consertadas antes de sair:**
- a linha estava no latao (`--brass`): **3,66:1** no Pergaminho e 4,34:1 no
  Escuro, abaixo dos 4,5:1 de letra pequena. Passou ao `--text-soft` (7,66 /
  9,82 / 9,09), e o dourado ficou num fio em cima, que e enfeite;
- no painel o hebraico nao ganhava a fonte hebraica (o `.da-heb` estava preso
  a `.dedicatoria-app`);
- a frase alema estava torta.

**E duas coisas que ela achou e que JA ESTAVAM na v74 — nao consertadas, ficam
para ele decidir:**
- **com `?n=sefaradi` no endereco e nada guardado, o rotulo diz "Chabad" e o
  audio e o Sefaradi.** Medido na v74 publicada, igual. E a familia de 03/09
  ("duas contas para a mesma pergunta"), no caminho de quem abre por um link
  com `?n=`.
- `checar-sincronia.mjs` da **verso errado = 2 no sefaradi_yatom e 1 no
  sefaradi_derabanan**; este arquivo diz que tem de ser zero. Os dados de
  sync nao foram tocados nesta rodada. Sincronia e com ele (regra 0).

**No Windows o `testar-contador.mjs` ficava vermelho a toa**: ele achava o
bloco SQL do COMO-LIGAR.md com `/```sql\n/`, e o git do Windows entrega CRLF.
Passou a `\r?\n` (v76). A mesma familia do aviso sobre a `trava-sincronia`.

## O numero por aparelho (02/12, v76) — a regra de privacidade mudou, por decisao dele

Ele: *"queria ter um lugar ou link que eu pudesse acessar o contador, e saber
quantas pessoas acessaram, quanto acessos de cada pessoa"*. Levei as duas
saidas — (1) contar sem identificar ninguem (faixas de uso, "primeira vez"),
(2) um numero por aparelho — com o custo de cada uma escrito, e ele escolheu a
**(2)**. Isto contraria, por escolha dele, o que estava escrito acima ("nunca
acrescentar identificador de aparelho"). O que vale a partir daqui:

- **O numero e sorteado no aparelho** (`tefila_aparelho`, 12 letras hexa,
  `crypto.getRandomValues`). Nao sai de nome, telefone, nada.
- **So existe para quem tocou "OK, prosseguir"** no aviso de privacidade
  (`tefila_consent === 'full'`). "Apenas o essencial" = sem numero, e a pergunta
  e feita a CADA envio, nunca guardada antes. Ate a v75 o contador ignorava essa
  escolha (nao fazia diferenca: nada identificava). Agora faz.
- **Vai junto com cada Kadish e com cada abertura do app** (`Contador.abriu()`,
  uma por carregamento, e tambem no aceite do aviso — senao a primeira abertura
  de quem aceita nunca contaria).
- **Mora numa tabela propria, `aparelhos`**: aparelho · pais · primeiro dia ·
  ultimo dia · aberturas · kadishim. **Sem IP, sem hora, sem cidade.** Aparelho
  + cidade + dia e uma pessoa numa cidade pequena — a mesma razao que deixou as
  cidades sem dia. As tabelas das SOMAS continuam sem aparelho nenhum.
- **A lista so sai com a chave**: `GET /aparelhos?k=` igual ao segredo
  `CHAVE_CONTADOR` do Worker (12+ caracteres). Sem o segredo configurado a porta
  fica FECHADA para todos. Os totais (`GET /`) continuam publicos: sao somas.
- **A pagina dele e o mesmo `contador.html`**, aberta uma vez com `?k=SENHA`. A
  senha fica guardada SO naquele aparelho e sai da barra na hora
  (`history.replaceState`) — para nao ir parar num print.
- **O aviso de privacidade mudou nas 8 linguas** (e no texto de reserva do
  HTML): dizia "dados anonimos", e com um numero por aparelho isso deixou de ser
  verdade. Agora diz o que se conta, que o numero e sorteado e sem nome, e que
  so com "OK, prosseguir". Cita o botao com o rotulo EXATO de cada lingua
  (conferido contra `consent_accept`; a primeira volta errou en e it). Medido num
  iPhone SE nas 8: cabe, e o botao continua no ponto do dedo.

**O documento do Drive com o worker ficou VELHO.** O COMO-LIGAR.md mandava
copiar o programinha de um Google Doc (137 linhas da v63). Agora manda abrir o
`raw.githubusercontent` do proprio `worker.js` — o arquivo do repositorio, que
nao tem como envelhecer. O Doc continua no Drive dele e nao deve ser usado.

**Provas:**
- `testar-contador.mjs` ganhou 17 conferencias (37 no total): pessoas, acessos e
  Kadishim por aparelho; sem numero o Kadish continua no total; numero de formato
  estranho, de fora do app ou com lixo nao vira aparelho; os totais publicos nao
  mostram aparelho; as **quatro** maneiras de NAO ler a lista (sem chave, chave
  errada, chave nao configurada, chave curta); colunas exatas da tabela nova.
  **Provada ao contrario**: com a lista aberta sem senha acusa 4; com `cidade`
  na tabela dos aparelhos acusa 3.
- **Ensaio de ponta a ponta sem Cloudflare**: o app servido com o
  `ENDERECO_GERAL` apontando para o MESMO `worker.js` sobre SQLite. Recusar = o
  Kadish sai sem numero e nenhum numero e criado; aceitar = abertura + Kadishim
  com o mesmo numero, e reabrir conta mais uma abertura; `contador.html?k=` mostra
  1 pessoa · 2 acessos · 2 Kadishim, a senha some da barra, senha errada diz que
  nao abriu e oferece esquecer.

**O que continua faltando e e dele:** criar a conta do Cloudflare (pendente
desde 21/08) e, agora, o segredo `CHAVE_CONTADOR` (passo 4b do COMO-LIGAR.md).
Sem isso nada sai de aparelho nenhum: `ENDERECO_GERAL` continua vazio.

## Ouvir e comparar (02/12, v77) — ESCONDIDO até ele aprovar

Ele escolheu o "Ouvir e comparar" em 02/12: *"a pessoa grava um verso e ouve o
Rabino e a si mesma em seguida, verso a verso"* — e o app **não dá nota**.
Depois: *"queria testar a parte da gravação e comparação antes de botar no ar"*.

- **Só existe com `?pratica` no endereço** (o index.html repassa a busca, e o
  recarregar do VERSAO também). Sem ele a tela nem existe no DOM. Ligar para
  todos é tirar a primeira linha do módulo, e isso é decisão dele.
- Botão "🎙 Gravar e comparar" numa linha do Treino. Tela entre o cabeçalho e
  o menu do pé (z-index 310, abaixo do menu, como as outras): frase N de T com
  ‹ ›, o hebraico e a transliteração da frase, ▶ Ouvir o Rabino · ● Gravar ·
  ▶ Ouvir a minha voz · ▶ Rabino, depois eu. Abre na frase onde a reza estava.
- **Não toca no módulo SYNC.** Só LÊ `SYNC.passos()` (que já traz o `parar` do
  fim-da-voz.json) e `SYNC.espiar()`. O Rabino toca num elemento PRÓPRIO, nunca
  no #audioPlayer. Um elemento só para as duas vozes: no iOS um elemento
  destravado por um toque continua destravado, e o "Rabino, depois eu" precisa.
- **O fim da frase**: agendado por relógio de parede (a lição de 28/08), com
  +150 ms de folga (depois do fim da voz há 320–760 ms de silêncio). Quando o
  prazo vence ele confere no relógio do áudio: se o som engasgou, arma de novo
  para o que falta. A primeira versão cortava a frase cedo quando o áudio
  demorava a carregar, e o teste pegou.
- **Formato da gravação**: o primeiro que o MediaRecorder aceitar, na ordem
  mp4 → webm/opus → webm → ogg, e o Blob leva o `mimeType` do gravador. O
  código antigo (toggleRecord, do admin) carimbava 'audio/webm' em tudo, e o
  iPhone não toca um mp4 chamado de webm.
- O microfone é solto ao tocar Parar: com ele aberto o iPhone toca baixinho,
  pelo alto-falante de ouvido.
- **Privacidade**: a gravação fica só na memória, some ao trocar de frase ou
  sair da tela, e nunca sai do aparelho. Nada é guardado.
- Textos na tabela `TXT` do próprio módulo, nas 8 línguas (as 7 além do pt são
  rascunho de IA).
- **testar-pratica.mjs** (no workflow): microfone de mentira do Chromium, 31
  conferências — escondido sem a marca, abre na frase certa, o Rabino começa
  DENTRO da frase e para no fim da voz, a gravação tem som, a minha voz toca,
  os dois em ordem, trocar de frase joga fora, o áudio da reza não é tocado,
  sem microfone explica por quê, menu e sair do Treino fecham, 8 línguas.
  Esteve vermelho com a versão ingênua (parava em 7,92 com a voz acabando em
  9,98).
- **O que o microfone de mentira NÃO prova**: o iPhone/iPad. O Safari grava em
  mp4 e a sessão de áudio muda quando o microfone abre — isso só se sabe no
  aparelho dele, e no iPad o microfone só abre em HTTPS (ou seja, publicado).

### v78 — não é tela por cima: é a própria tela do Treino (02/12)

Ele testou a v77 no iPhone e mandou três fotos: *"a tela ficou pequena
apertada e os botões de cima não estão funcionando. seguir o padrão das telas do
treino"*. A tela por cima do Kadish era o defeito, não o tamanho dela: tapava a
reza, e o alto ficava à vista mas trocar de Kadish não chegava nela.

Agora é um ESTADO do Treino (`body.pratica-aberta`): o Kadish continua no meio,
a **frase da vez fica marcada no próprio texto** (`.verse.pratica-frase`) e rola
até o meio da tela, o alto continua mandando, e **só a barra do play troca** —
somem o progresso, o play, as velocidades e as repetições; entram
`Comparar ✕` (sai, como o `Treino ✕`), ‹ Frase N de T ›, ● Gravar (linha
inteira), ▶ Rabino, ▶ Minha voz, ▶ Rabino e eu, ▶ Eu e o Rabino.

- **"Eu e o Rabino"** é dele, no meio da rodada: *"incluiria a possibilidade de
  poder ouvir a pessoa antes do rabino"*.
- Trocar de Kadish ou de tradição com a barra aberta redesenha os versos; um
  observador no `#main` refaz a lista de frases, joga fora a gravação (era de
  outra frase) e devolve a marca ao texto novo.
- O `testar-pratica.mjs` passou a cobrar exatamente a queixa: nenhuma tela por
  cima, a frase marcada no texto e a vista acima da barra, todos os botões no
  ponto do dedo no iPhone SE, ≥ 40% da tela para o Kadish, **o botão do tipo de
  Kadish e os filtros do alto funcionando com a barra aberta**, e o "Eu e o
  Rabino" tocando na ordem dele. 37 conferências.
- Na comparação das 8 línguas, "Frase 1 de 16" é igual em espanhol e
  português, e está certo. A pergunta usa frases que não colidem por acaso.
- **O testar-instalar.mjs leva ~8,5 minutos**, e não trava. Cada língua ainda
  tenta tocar no "Pular" do passo a passo, que desde a v71 não abre mais
  sozinho; cada toque espera 30s antes do `.catch`. Rodado com limite de 5 min,
  parece travado. Não mexi: é a checagem de outra coisa, e tirar o toque é
  decisão de uma rodada própria.

### v78, versão final — o TREINO ÚNICO (02/12)

Ele, vendo as duas barras (Treino e Comparar): *"está ficando confuso, muitas
opções de treino, como podemos colocar o treino todo numa única tela"*. Com
`?pratica`, **entrar no Treino já abre uma barra só** (o "Gravar e comparar"
como porta separada saiu):

    Treino ✕ · ‹ Frase N de T › · ⚙
    Repetir a frase   1× 2× 3× 5×
    ▶ Ouvir o Rabino   ● Gravar
    ▶ Minha voz        ⇄ Comparar      (só depois de gravar)

- **As repetições ficam À VISTA.** A primeira versão as pôs no ⚙ e ele viu na
  hora: *"no treino anterior, podia ouvir várias vezes a mesma frase, aqui isso
  some"*. No ⚙ ficam só a velocidade, a ordem do Comparar (Rabino primeiro / Eu
  primeiro — o "ouvir a pessoa antes do rabino" dele) e "No fim da frase:
  Parar | Seguir" (Seguir é o padrão: o Treino de sempre, que continua sozinho,
  decisão de 26/08).
- **Velocidade e repetição são as do PRÓPRIO Treino**: os botões daqui tocam nos
  `#speedToggle`/`#repeatToggle` escondidos. Uma conta só.
- **Só a frase selecionada fica em destaque** (ele, na foto: o "Yitgadal" aceso
  que sobrava da reza). O `.active` da reza é apagado por CSS enquanto a barra
  está aberta — por classe ele voltava, porque o SYNC re-acende sozinho.
  Enquanto o Rabino desta barra fala, acende a palavra dele (`.pratica-palavra`).
- **Tocar numa palavra toca só ela** (e leva à frase dela), na captura, antes
  do balão — é o "treino por palavra" sem botão novo.
- Entrar no Treino continua voltando à primeira frase, como sempre foi.
- **Margem do fim da frase: 50 ms.** Com 300 ms a frase 1 parava 0,11 s antes
  do fim da voz (o teste pegou).
- A comparação antes/depois, em foto, está em `treino-antes-depois.png` (não
  commitado; é para ele ver).

### v78 — a PROPOSTA C, com as duas regras dele (03/12)

Ele ainda achava a barra única com informação demais. A crítica de UX (sete
ideias ao mesmo tempo; a velocidade, escolhida uma vez, ocupando uma linha;
botões parecidos lado a lado) levou à proposta C: **dois botões grandes e mais
nada**. Ele sugeriu *"quando entra abre tudo e na hora que roda o rabino ou
grava fica a proposta C"* — e o risco disso é a tela pular (foi o que o fez
tirar o cabeçalho que fechava no play, v65: *"elimina-se assim a tela
rezando"*). Saiu com duas regras, e o teste cobra as duas:

1. **Os dois botões grandes nunca saem do lugar.** Os ajustes moram ACIMA do
   topo (✕ · ‹ Frase › · ⚙); a barra cresce para cima. Medido: a posição do
   Ouvir e do Gravar é a mesma com os ajustes abertos, recolhidos e depois de
   gravar (quando o lugar do Ouvir vira o "Rabino e eu").
2. **Ao entrar no Treino os ajustes vêm abertos; o primeiro toque em Ouvir ou
   Gravar os recolhe, e só o ⚙ os reabre.** Nunca reabrem sozinhos.

Antes de gravar: ▶ Ouvir o Rabino · ● Gravar. Depois: ▶ Rabino e eu (ou
"Eu e o Rabino", conforme a ordem no ⚙) · ↺ Gravar de novo. O "Minha voz"
sozinho saiu. A frase de privacidade mora dentro dos ajustes.

Achado pelo teste: ao fim da comparação o botão continuava dizendo "Parar"
meio segundo (o respiro antes do "acabou"), e um toque ali PARAVA em vez de
recomeçar. Agora o fim do Comparar não espera.

### Avisos de pronúncia — ESTACIONADO por decisão dele (03/12)

Ele quer o app dizendo *"Você pronunciou errado o 'shemêh'"* — é, nas palavras
dele, "o importante". Levantado e NÃO feito, a pedido dele ("deixamos assim por
enquanto"):
- reconhecedor de voz comum (iPhone, Google, Whisper) não serve: aramaico
  litúrgico, e ele "corrige" para a palavra mais parecida;
- o caminho que pode funcionar: modelo que escreve os SONS (fonemas), comparado
  com a transliteração dele e com o que o mesmo modelo ouve na voz do Rabino
  (a régua), palavra a palavra, usando os tempos do sync/;
- custo: o modelo não roda no iPhone → servidor → a voz sai do aparelho (muda a
  privacidade; teria de ser opcional e explicado) e há custo mensal;
- antes de qualquer app: teste no computador com 10 frases certas e 10 erradas
  de propósito gravadas por ele, medindo achados E falsos alarmes.
O que é seguro e ficou oferecido: avisos de gravação (baixa, cortada) e de
ritmo (rápido/devagar, pausa), tudo no aparelho.

## O painel do contador e o USO do app (08/12, v79)

Ele: *"quero incluir uma página com contadores, número de acessos, tempo dentro
do app, se leu kadish, de onde… o máximo de informações relevantes"*. Perguntei
o que passaria a ser contado (cada item muda o aviso de privacidade) e ele
escolheu os quatro: **tempo no app, como usam, tipo de aparelho, dia a dia**.

**O que sai do aparelho, e só com o número sorteado (aceite do aviso NOVO):**
- na abertura: tipo de aparelho (iphone/ipad/android/computador/outro — nunca
  modelo), se está instalado na tela inicial, e **quantas** pessoas há em "Por
  quem rezo" (o número; o nome nunca sai — o `testar-uso.mjs` cadastra um nome
  e procura por ele em todos os pedidos);
- `tempo`: segundos com a página VISÍVEL, enviados ao esconder o app e a cada
  5 minutos (no iPhone a aba escondida pode morrer sem aviso). 1 s a 4 h por
  envio; o resto é lixo;
- `uso`: `comecou` (o áudio tocando a partir do começo, uma vez por passagem —
  comparado com os que terminam, diz quantos param no meio), `treino` (entrar
  no Treino), `gravou` (gravar a própria voz: o fato, nunca o áudio).

**O aviso de privacidade mudou nas 8 línguas** e ganhou versão:
`tefila_consent_versao = '2'`. Quem tinha aceitado o aviso velho (que só falava
de aberturas) **vê o aviso de novo** e não manda nada de uso até aceitar o novo.
"Apenas o essencial" continua sem número e sem uso. Uma conta só para "precisa
do aviso?": `Contador.precisaDoAviso()`, usada pelo banner e pelo
`aVezEDeOutro()` do convite de instalar.

**No Cloudflare:** a tabela `aparelhos` ganhou 7 colunas e há uma tabela nova,
`diario` (dia · evento · n — sem aparelho, país, cidade nem hora). Um banco que
já existe precisa da `contador-cloudflare/migracao-2026-12-08.sql` ANTES do
worker novo. O `GET /aparelhos?k=` devolve o relatório inteiro (ativos 7/30
dias, voltaram, do começo ao fim, uso, tipos de aparelho, os últimos 90 dias).
Os totais públicos (`GET /`) não mudaram e continuam sem nada de uso.

**A página (`contador.html`)** foi refeita seguindo o método de dataviz: uma cor
só (latão) para quantidade, barras finas saindo de uma base, número em letra
sem serifa, valor ao lado de cada barra, dica ao passar o dedo e "ver em
tabela" em cada gráfico do dia a dia, modo escuro próprio. Os gráficos são
desenhados na largura REAL do cartão: reduzidos para caber, as datas do eixo
davam ~6 px no celular.

**Testes:** `testar-contador.mjs` (+15: tempo, uso, tipo, instalado, número de
cadastros, lixo recusado, aparelho que nunca abriu não vira linha, dia a dia,
`diario` sem aparelho, relatório fechado sem senha, totais públicos sem uso) e
`testar-uso.mjs` (novo, no workflow: o que SAI do navegador, pedido a pedido).
O banco de mentira do teste passou a responder `meta.changes`, como o D1 de
verdade. Provado que sabe reprovar: tirando a exigência da versão 2 do aviso,
ele acusa o envio de quem só tinha aceitado o aviso velho.

### v80 — páginas, tempo em cada uma, salvaram como app (08/12)

Ele: *"quantos acessos teve, em que páginas por quanto tempo, quantos salvaram
como app, quantos entraram no app"*.
- **A tela de agora sai da MESMA conta do item aceso do menu** (`pintarMenu` →
  `contarTela`): kadish, treino, comousar (passo a passo), porquem, oque,
  onderezar, ajustes, e `aprender` (a página aprender.html passou a carregar o
  contador.js). Tempo só com a página visível; o pedaço sai ao trocar de tela,
  ao esconder o app e a cada 5 min; `nova` marca a visita.
- Cloudflare: tabela `telas` (aparelho · tela · vezes · segundos — sem dia,
  hora, cidade ou nome), `migracao-2026-12-08-telas.sql` para o banco que já
  existe; e o `diario` ganhou `abertura_app` (entradas pelo ícone salvo).
- Não mudou o aviso de privacidade: ele já diz "como este aparelho usa o app —
  quantas vezes abre, por quanto tempo". **Acessos e páginas contam só quem
  aceitou** — a promessa a quem toca "Apenas o essencial". O painel diz isso.
- `testar-uso.mjs`: as telas saem com o nome certo e cada visita conta uma vez.
  Achado no caminho: o teste tinha "escondido" a página num passo anterior e
  nunca a mostrava de novo — escondida, o certo é contar zero, e ele contou.

## A tela não descia com o Kadish (08/12, v81) — e a auditoria

Ele: *"quando aperto o play não vai descendo de linha… o texto não desce
conforme o andamento do kadish"*. **Estava certo, e o defeito era antigo.** A
câmera do SYNC (`mirar`) mirava SÓ o hebraico (`.word`). Desde que o app abre
só com a transliteração, o hebraico fica `display:none` — sem lugar na tela,
`getBoundingClientRect` dá zero e a página não desce. Com o hebraico ligado
funcionava, e era assim que todas as checagens abriam o app ou nem tocavam.
Mirava também o verso `k` (no treino por palavra é o PASSO, não o verso).

**O conserto é dentro do módulo SYNC, com autorização dele ("Sim, pode"),
registrada na `trava-sincronia.json`.** A câmera mira a palavra VISÍVEL do
verso `kv` (transliteração ou hebraico) ou o verso inteiro (só tradução), e
não mexe na página quando o alvo não tem lugar na tela. Nenhum tempo mudou —
a trava conferiu as 815 palavras.

**`checar-rolagem.mjs`** (nova, no workflow): toca o Kadish e cobra que a
página desça e que a palavra acesa fique entre 10% e 75% da altura — nas 4
combinações de camadas, no iPhone e no computador, na reza e no Treino. A
primeira versão dela errou o nome das camadas (`hebrew` em vez de `heb`) e
media sempre a tela de sempre; agora ela confere que a camada pedida VALEU.
Provada contra a cópia de antes do conserto: 6 falhas, exatamente os casos sem
hebraico.

**A auditoria** teve três partes: todas as checagens (inclusive as que não
estão no workflow), um tour tela a tela no tamanho do iPhone, e uma revisão
independente do código da v75 à v80. A revisão achou 7 pontos, nenhum no
Cloudflare nem de privacidade; os 6 que importam foram consertados:
1. "Rabino e eu": o Parar no meio segundo entre as duas vozes não parava a
   segunda (teste novo no `testar-pratica.mjs`);
2. **iPhone: o primeiro "Ouvir o Rabino" podia ficar mudo** — o play esperava
   o áudio carregar, fora do toque, e o iOS recusa. Agora o play sai DENTRO do
   toque, mudo, e o som vem quando carrega. Não dá para provar no Chromium;
   **precisa ser conferido no iPhone dele**;
3. computador que dorme com a aba "visível" somava até 4 h falsas: pedaço de
   tempo maior que 6 min vai fora;
4. o tempo antes de aceitar o aviso entrava na primeira tela (teste novo no
   `testar-uso.mjs`);
5. o passo a passo ("Como usar") podia ser contado como outra tela;
6. o laço que acende as palavras na gravação podia duplicar.
Ficou de fora, por ser raro: o primeiro pedaço de tela de um aparelho novo
pode chegar ao Cloudflare antes da abertura e se perder.
**Conferido por ele no iPhone (08/12, v81): "testei no iphone, funcionou"** — a
tela desce com o Kadish e o primeiro "Ouvir o Rabino" do Treino com gravação
(`?pratica=1`) toca já no primeiro toque.

### v82 — "quantos acessaram, mesmo que só para ver" (08/12)

Toda abertura do app passa a contar, inclusive de quem não respondeu ao aviso
ou tocou "Apenas o essencial" — e por isso **SEM número de aparelho**: só o dia,
o país (do Cloudflare) e quantos, na tabela `visitas` (dia · país · n), a mesma
forma da contagem de Kadishim, que sempre valeu para todos. Isso dá o total de
ACESSOS; "quantas PESSOAS" continua só de quem aceitou — sem número não há como
saber se duas visitas são da mesma pessoa, e o painel diz isso.
- `Contador.visitou()` espera 3 s: se a página se recarregar sozinha para buscar
  a versão nova (o VERSAO), ou a pessoa fechar na hora, não conta duas. Aba
  aberta escondida conta quando aparecer.
- O aviso de privacidade ganhou a primeira metade nas 8 línguas: "Este app conta
  os Kadishim ditos e quantas vezes é aberto, sem saber quem é; e, se você tocar
  em OK…". A versão do aceite NÃO mudou: o que se pede a quem aceita é o mesmo.
- `migracao-2026-12-08-visitas.sql` para o banco que já existe.
- `testar-uso.mjs` cobra que de "Apenas o essencial" sai UMA visita, sem
  número, e nada mais; `testar-contador.mjs` cobra que `visitas` não tem
  aparelho, hora, cidade nem nome, e que visita de fora do app não conta.

**Dia por dia no painel (31/12, ainda na v82).** Ele: *"quero tudo isso no
contador e por dia também"*. O painel ganhou a lista "dia por dia" (acessos,
pessoas novas, tempo, Kadishim; tocar abre de onde vieram, o que abriram e o que
fizeram). As telas por dia vão para o `diario` como `tela:<nome>` (visitas) e
`telaseg:<nome>` (segundos), SEM aparelho e sem migração; a tabela `telas`, que
tem aparelho, continua sem dia — as duas nunca se juntam. O país vai por dia; a
cidade continua sem dia, de propósito. O dia é UTC: vira às 21h de Brasília, e o
painel diz isso. Antes da v82 não há telas por dia ("não registrado neste dia").
**A senha do contador se digita na página (31/12).** Ela vinha só no endereço
(`?k=`), e uma senha com `#`, `&`, `+` ou `%` chegava cortada ou trocada; e o
exemplo "SUA-SENHA" podia ficar gravado. Agora há um campo em `contador.html`,
com "mostrar a senha"; o `?k=` continua valendo.
**As checagens do GitHub ficaram paradas de 08/12 a 31/12 (erro meu).** Um `: `
no nome de um passo do `checagens.yml` (v79) invalidou o arquivo, e o workflow
falhava em 0 s, sem rodar nada. Nome de passo com dois-pontos vai entre aspas; e
depois de mexer no workflow, ver no GitHub se ele RODOU, não só se foi enviado.
O campo "Value" do Cloudflare aceita várias linhas: um Enter no fim da senha
entrava nela e nunca mais conferia. O worker ignora espaço e Enter nas pontas, e
a recusa diz (`configurar: true`) só se a senha guardada lá for curta demais.
