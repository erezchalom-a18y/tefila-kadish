-- v82 (08/12/2026): todas as visitas, sem numero de aparelho. Para um banco que
-- JA EXISTE; rodar UMA vez, ANTES do worker novo.
CREATE TABLE IF NOT EXISTS visitas (
  dia  TEXT    NOT NULL,
  pais TEXT    NOT NULL,
  n    INTEGER NOT NULL DEFAULT 0,
  PRIMARY KEY (dia, pais)
);
