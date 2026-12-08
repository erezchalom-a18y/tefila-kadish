-- v79 (08/12/2026): o uso do app. Para um banco que JA EXISTE (criado com o
-- schema de antes). Um banco novo nao precisa disto: o schema.sql ja traz tudo.
-- Rodar UMA vez, no Console do banco `kadish`, ANTES de publicar o worker novo
-- (o worker novo le estas colunas; sem elas a lista com senha da erro).
ALTER TABLE aparelhos ADD COLUMN segundos    INTEGER NOT NULL DEFAULT 0;
ALTER TABLE aparelhos ADD COLUMN plataforma  TEXT    NOT NULL DEFAULT '';
ALTER TABLE aparelhos ADD COLUMN instalado   INTEGER NOT NULL DEFAULT 0;
ALTER TABLE aparelhos ADD COLUMN comecados   INTEGER NOT NULL DEFAULT 0;
ALTER TABLE aparelhos ADD COLUMN treinos     INTEGER NOT NULL DEFAULT 0;
ALTER TABLE aparelhos ADD COLUMN gravacoes   INTEGER NOT NULL DEFAULT 0;
ALTER TABLE aparelhos ADD COLUMN cadastrados INTEGER NOT NULL DEFAULT 0;
CREATE TABLE IF NOT EXISTS diario (
  dia    TEXT    NOT NULL,
  evento TEXT    NOT NULL,
  n      INTEGER NOT NULL DEFAULT 0,
  PRIMARY KEY (dia, evento)
);
