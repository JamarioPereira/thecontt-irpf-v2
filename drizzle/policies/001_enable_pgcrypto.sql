CREATE EXTENSION IF NOT EXISTS pgcrypto;
CREATE EXTENSION IF NOT EXISTS pg_trgm;

CREATE INDEX IF NOT EXISTS clientes_nome_trgm_idx
  ON clientes USING gin (nome_completo gin_trgm_ops);
