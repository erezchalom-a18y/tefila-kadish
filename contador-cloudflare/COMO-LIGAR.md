# Como ligar o contador geral — passo a passo

**Faça num computador.** Os passos 1, 2, 4 e 5 provavelmente funcionam no iPad,
mas o passo 3 é colar código num editor dentro do navegador — num tablet isso é
brigar com a tela, e **eu não tenho como testar daqui** (a rede deste ambiente
não alcança o Cloudflare). Depois do que aconteceu com o Apps Script em 15/09,
não vou escrever "dá para fazer do iPad" sem ter visto.

São **cinco passos** e uns **quinze minutos**. Só faz sentido fazer uma vez —
e dá para fazer na mesma sentada do Apps Script do "Sua opinião".

Se em algum ponto a tela não estiver como está escrito aqui, pare e me avise —
é melhor eu ajustar o texto do que você adivinhar.

---

## Antes de começar: o que isto é

O app está no GitHub Pages, que só sabe **entregar arquivo**. Ele não guarda
nada. Por isso a conta de cada aparelho funciona (fica no próprio celular) mas o
total de todo mundo não existe.

O Cloudflare vai ser esse lugar que guarda. Ele recebe um aviso a cada Kadish
dito e soma. Guarda **só isto**:

> país · nussach · tipo · língua · dia · quantos
>
> e, numa tabela separada: **cidade · país · quantos** — sem o dia

Não guarda endereço de internet, aparelho, nome nem hora. Duas pessoas do mesmo
país, no mesmo dia, no mesmo nussach, viram o número 2 — e não há como
separá-las depois. Não existe o que vazar.

**Por que a cidade fica sem o dia.** "Cidade X, dia 15/09, 1 Kadish" é quase um
nome numa cidade pequena: quem sabe que alguém daquela comunidade está de luto
fecha a conta sozinho. Sem o dia, a mesma linha diz só "já rezaram daqui" — que
é o que você quis ver, e nada mais. Pelo mesmo motivo a tabela das cidades não
tem nussach nem língua: cruzar três coisas numa cidade pequena volta a apontar
para uma pessoa. Há checagem cobrando isso, e ela sabe reprovar.

A cidade vem do próprio Cloudflare, junto com o país. Quando ele não souber, a
linha simplesmente não entra e o Kadish continua contando no total e no país —
a lista de cidades fica mais curta, nunca some um Kadish.

**É de graça** nesta escala. O plano gratuito do Cloudflare dá 100 mil pedidos
por dia. Se o app tiver mil pessoas rezando duas vezes por dia, são 2 mil.

---

## Passo 1 — criar a conta

1. Abra **dash.cloudflare.com/sign-up**
2. E-mail e senha. Confirme pelo e-mail que chegar.
3. Se ele pedir para adicionar um site (domínio), **pule** — não precisamos.

---

## Passo 2 — criar o banco (onde os números ficam)

1. No menu da esquerda, procure **Storage & Databases** e clique em **D1 SQL Database**.
   (Em algumas contas aparece só como **D1**.)
2. Clique em **Create** (ou **Create database**).
3. Nome: **`kadish`**
4. Clique em **Create**.
5. Com o banco aberto, procure a aba **Console** (ou **Query**).
6. Cole exatamente isto e clique em **Execute** (ou **Run**):

```sql
CREATE TABLE IF NOT EXISTS contagem (
  pais    TEXT    NOT NULL,
  nussach TEXT    NOT NULL,
  tipo    TEXT    NOT NULL,
  lingua  TEXT    NOT NULL,
  dia     TEXT    NOT NULL,
  n       INTEGER NOT NULL DEFAULT 0,
  PRIMARY KEY (pais, nussach, tipo, lingua, dia)
);

CREATE TABLE IF NOT EXISTS cidades (
  pais   TEXT    NOT NULL,
  cidade TEXT    NOT NULL,
  n      INTEGER NOT NULL DEFAULT 0,
  PRIMARY KEY (pais, cidade)
);

CREATE TABLE IF NOT EXISTS aparelhos (
  aparelho     TEXT    NOT NULL PRIMARY KEY,
  pais         TEXT    NOT NULL,
  primeiro_dia TEXT    NOT NULL,
  ultimo_dia   TEXT    NOT NULL,
  aberturas    INTEGER NOT NULL DEFAULT 0,
  kadishim     INTEGER NOT NULL DEFAULT 0,
  segundos     INTEGER NOT NULL DEFAULT 0,
  plataforma   TEXT    NOT NULL DEFAULT '',
  instalado    INTEGER NOT NULL DEFAULT 0,
  comecados    INTEGER NOT NULL DEFAULT 0,
  treinos      INTEGER NOT NULL DEFAULT 0,
  gravacoes    INTEGER NOT NULL DEFAULT 0,
  cadastrados  INTEGER NOT NULL DEFAULT 0
);

CREATE TABLE IF NOT EXISTS diario (
  dia    TEXT    NOT NULL,
  evento TEXT    NOT NULL,
  n      INTEGER NOT NULL DEFAULT 0,
  PRIMARY KEY (dia, evento)
);

CREATE TABLE IF NOT EXISTS telas (
  aparelho TEXT    NOT NULL,
  tela     TEXT    NOT NULL,
  vezes    INTEGER NOT NULL DEFAULT 0,
  segundos INTEGER NOT NULL DEFAULT 0,
  PRIMARY KEY (aparelho, tela)
);

CREATE TABLE IF NOT EXISTS visitas (
  dia  TEXT    NOT NULL,
  pais TEXT    NOT NULL,
  n    INTEGER NOT NULL DEFAULT 0,
  PRIMARY KEY (dia, pais)
);
```

Se aparecer algo como *Query executed successfully*, deu certo.
(Este mesmo texto está no arquivo `schema.sql`, aqui do lado.)

---

## Passo 3 — criar o programinha

1. No menu da esquerda: **Compute (Workers)** → **Workers & Pages**.
2. **Create** → **Start with Hello World!** (ou **Create Worker**).
3. Nome: **`contador-kadish`**
4. **Deploy** (ele publica um "olá mundo" — é só para existir).
5. Clique em **Edit code** (ou **</> Edit code**).
6. **Apague tudo** o que estiver no editor.
7. Cole o programinha. Abra noutra aba do MESMO computador o endereço abaixo
   — é o arquivo puro, só texto, sem nada em volta —, aperte **Ctrl+A**
   (seleciona tudo), **Ctrl+C** (copia), volte ao editor e **Ctrl+V**:

   https://raw.githubusercontent.com/erezchalom-a18y/tefila-kadish/main/contador-cloudflare/worker.js

   (Até a v75 o código estava num documento do Drive. Na v76 o programinha
   mudou — ganhou o número por aparelho —, e aquele documento ficou com a
   versão VELHA. Este endereço é o próprio arquivo do repositório, então nunca
   fica desatualizado. **Não use mais o documento do Drive.**)
8. Clique em **Deploy** (ou **Save and deploy**).

---

## Passo 4 — ligar o programinha ao banco

Sem este passo o programinha não acha onde guardar.

1. Volte à página do Worker `contador-kadish`.
2. Aba **Settings** → **Bindings** (em algumas contas: **Variables** →
   **D1 database bindings**).
3. **Add** → escolha **D1 database**.
4. **Variable name:** `DB`  ← precisa ser exatamente `DB`, em maiúsculas.
5. **D1 database:** escolha `kadish`.
6. **Deploy** / **Save**.

---

## Passo 4b — a senha da lista por aparelho (v76)

A lista "aparelho por aparelho" (quantas vezes cada um abriu o app e quantos
Kadishim disse) **só sai com senha**. Os totais continuam abertos, como antes.

1. Na página do Worker `contador-kadish`: **Settings** → **Variables and
   Secrets**.
2. **Add** → tipo **Secret**.
3. **Variable name:** `CHAVE_CONTADOR`  ← exatamente assim.
4. **Value:** uma senha comprida, **com pelo menos 12 letras e números**
   (com menos que isso o programinha recusa e a lista fica fechada).
   Guarde-a: é ela que abre a sua página.
5. **Deploy** / **Save**.

Sem este passo nada quebra: os Kadishim continuam somando, e a lista por
aparelho simplesmente fica fechada para todo mundo — inclusive para você.

---

## Passo 5 — me passar o endereço

Na página do Worker aparece um endereço parecido com:

```
https://contador-kadish.alguma-coisa.workers.dev
```

**Copie esse endereço e me mande.** Eu ponho no lugar certo, confiro que está
somando e te aviso. São dois minutos.

Se preferir fazer você mesmo: no GitHub, abra o arquivo `contador.js`, clique no
lápis, e na linha que diz

```js
const ENDERECO_GERAL = '';
```

ponha o endereço entre as aspas:

```js
const ENDERECO_GERAL = 'https://contador-kadish.alguma-coisa.workers.dev';
```

Depois **Commit changes**. Pronto — a partir daí o total geral aparece em
`contador.html`.

**A sua página com a lista por aparelho** é o mesmo `contador.html`, com a
senha do passo 4b no fim do endereço, depois de `?k=`:

```
https://kadish.app/contador.html?k=SUA-SENHA
```

Abra esse endereço uma vez em cada aparelho seu: a página guarda a senha ali
mesmo e, nas próximas vezes, basta `https://kadish.app/contador.html`.
**Não mande esse endereço com a senha para ninguém** — quem o tiver vê a lista.

---

## Como saber que funcionou

1. Abra o app, escolha um Kadish e deixe o áudio **até o fim**.
2. Abra `contador.html`. A conta de cima (deste aparelho) sobe na hora.
3. O total de todo mundo, mais abaixo, deve mostrar 1 e o país **Brasil**.
4. E, logo acima do país, a sua cidade. **Se a lista de cidades não aparecer** e
   o resto estiver certo, não é defeito nosso: é o Cloudflare não tendo mandado
   a cidade naquele pedido. O país continua valendo.

Se o total geral disser "não consegui falar com o contador geral", quase sempre
é o passo 4 (o nome da variável tem que ser `DB`) ou o passo 3 (o código não foi
publicado). Me mande o print e eu digo qual dos dois é.

---

## O que fazer se você mudar de ideia

Apagar tudo é fácil: no Cloudflare, apague o Worker e o banco. E no `contador.js`,
deixe `ENDERECO_GERAL` vazio de novo — a partir daí nada mais sai de aparelho
nenhum, e a conta de cada aparelho continua funcionando como antes.

---

## O que já foi conferido, sem gastar nada

`node testar-contador.mjs` roda o mesmo programinha no computador, sobre o mesmo
SQLite que o Cloudflare usa, e prova que:

- soma certo, e soma **de forma atômica** — 100 pessoas rezando ao mesmo tempo
  dão 100, não 97;
- o país vem junto e é guardado;
- lixo é recusado: nussach inventado, língua inventada, corpo torto — nada soma;
- pedido que não vem do app não soma;
- as tabelas das somas **não têm** coluna de IP, de aparelho nem de hora;
- a tabela dos aparelhos (v76) guarda **só** o número sorteado, o país, o
  primeiro e o último dia e as duas contagens — nada de IP, hora ou cidade;
- a lista por aparelho **não sai sem a senha**, nem com a senha errada, nem
  quando a senha não foi configurada;
- um número de aparelho em formato estranho é recusado;
- a tabela das cidades **não tem coluna de dia** — e, para isso não ser só uma
  promessa, a checagem foi provada ao contrário: pondo o dia ali de propósito,
  ela acusa `pais, cidade, dia, n` e reprova;
- conta certo por cidade, e um Kadish sem cidade continua entrando no total;
- se o banco cair, quem está rezando não percebe nada.

Isso não substitui o teste de verdade do passo "Como saber que funcionou" — mas
quer dizer que, se der errado, o problema vai estar na configuração, não no
código.
