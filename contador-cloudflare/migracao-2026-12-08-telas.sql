-- v80 (08/12/2026): as telas do app. Para um banco que JA EXISTE. Rodar UMA vez,
-- ANTES do worker novo. Um banco novo nao precisa: o schema.sql ja traz.
CREATE TABLE IF NOT EXISTS telas (
  aparelho TEXT    NOT NULL,
  tela     TEXT    NOT NULL,
  vezes    INTEGER NOT NULL DEFAULT 0,
  segundos INTEGER NOT NULL DEFAULT 0,
  PRIMARY KEY (aparelho, tela)
);
