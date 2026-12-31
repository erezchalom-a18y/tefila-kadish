-- A tabela dos totais. Uma linha por combinacao de pais, nussach, tipo, lingua
-- e dia. Nao ha coluna de pessoa, de aparelho nem de IP: nao existe o que vazar.
-- (O numero do aparelho, desde a v76, mora so na tabela `aparelhos`, no fim.)
CREATE TABLE IF NOT EXISTS contagem (
  pais    TEXT    NOT NULL,
  nussach TEXT    NOT NULL,
  tipo    TEXT    NOT NULL,
  lingua  TEXT    NOT NULL,
  dia     TEXT    NOT NULL,          -- AAAA-MM-DD, sem hora, de proposito
  n       INTEGER NOT NULL DEFAULT 0,
  PRIMARY KEY (pais, nussach, tipo, lingua, dia)
);

-- A tabela das cidades, e ela e SEPARADA por um motivo de privacidade, nao de
-- arrumacao. Repare no que NAO tem aqui: dia.
--
-- "Cidade X, dia 15/09, 1 Kadish" e quase um nome numa cidade pequena: quem
-- sabe que alguem daquela comunidade esta de luto fecha a conta sozinho. Sem o
-- dia, a mesma linha diz apenas "ja rezaram daqui" — que e o que ele quis ver,
-- e nada mais. Por isso tambem nao ha nussach nem lingua aqui: cruzar tres
-- coisas numa cidade pequena volta a apontar para uma pessoa.
--
-- A cidade vem do proprio Cloudflare (request.cf.city). Quando ele nao souber,
-- a linha simplesmente nao entra.
CREATE TABLE IF NOT EXISTS cidades (
  pais   TEXT    NOT NULL,
  cidade TEXT    NOT NULL,
  n      INTEGER NOT NULL DEFAULT 0,
  PRIMARY KEY (pais, cidade)
);

-- A tabela dos aparelhos (02/12, v76). DECISAO DELE: "quero saber quantas
-- pessoas acessaram, quantos acessos de cada pessoa". Entre as duas saidas
-- que levei, ele escolheu o numero por aparelho. Entao aqui ha, sim, uma
-- coluna de aparelho — mas o aparelho e um numero SORTEADO no proprio
-- telefone, que nao diz quem e a pessoa, e so existe em quem aceitou o aviso
-- de privacidade com "OK, prosseguir".
--
-- Desde 08/12 (v79, decisao dele) tambem: quantos segundos o aparelho passou no
-- app (soma), o TIPO de aparelho (iphone/ipad/android/computador/outro), se o
-- app foi instalado na tela inicial, e quantas vezes comecou um Kadish, entrou
-- no Treino, gravou a propria voz, e QUANTAS pessoas cadastrou em "Por quem
-- rezo" (so o numero; o nome nunca sai do aparelho).
--
-- O que NAO tem aqui, de proposito: IP, hora, cidade, nome. Aparelho + cidade
-- + dia apontaria para uma pessoa numa cidade pequena — a mesma razao que
-- deixou a tabela das cidades sem dia.
--
-- A lista desta tabela so sai do Worker com a chave (segredo CHAVE_CONTADOR).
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

-- O dia a dia (08/12, v79). DECISAO DELE: "acessos dia a dia, tempo dentro do
-- app, como usam". Uma linha por dia e por evento, e so a soma: nao ha aparelho,
-- pais, cidade nem hora aqui. "Dia 08/12, 14 aberturas" nao aponta para ninguem.
CREATE TABLE IF NOT EXISTS diario (
  dia    TEXT    NOT NULL,
  evento TEXT    NOT NULL,
  n      INTEGER NOT NULL DEFAULT 0,
  PRIMARY KEY (dia, evento)
);

-- As telas do app (08/12, v80). DECISAO DELE: "em que paginas, por quanto
-- tempo". Uma linha por aparelho e tela: quantas vezes entrou e quantos segundos
-- ficou. Sem dia, sem hora, sem cidade: "aparelho X ficou 4 min em Ajustes" nao
-- diz quando, nem quem.
CREATE TABLE IF NOT EXISTS telas (
  aparelho TEXT    NOT NULL,
  tela     TEXT    NOT NULL,
  vezes    INTEGER NOT NULL DEFAULT 0,
  segundos INTEGER NOT NULL DEFAULT 0,
  PRIMARY KEY (aparelho, tela)
);

-- Todas as visitas (08/12, v82). DECISAO DELE: "quantos acessaram, mesmo que
-- so para ver". Conta TODA abertura do app, inclusive de quem nao respondeu ao
-- aviso ou tocou "Apenas o essencial" — por isso SEM numero de aparelho: so o
-- dia, o pais e quantos. E a mesma forma da contagem de Kadishim, que sempre
-- valeu para todos. Da o total de acessos; "quantas pessoas" continua so de
-- quem aceitou (sem numero nao ha como saber se duas visitas sao a mesma pessoa).
CREATE TABLE IF NOT EXISTS visitas (
  dia  TEXT    NOT NULL,
  pais TEXT    NOT NULL,
  n    INTEGER NOT NULL DEFAULT 0,
  PRIMARY KEY (dia, pais)
);
