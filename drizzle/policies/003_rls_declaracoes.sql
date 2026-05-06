ALTER TABLE declaracoes ENABLE ROW LEVEL SECURITY;

CREATE POLICY "auth read declaracoes" ON declaracoes
  FOR SELECT TO authenticated USING (true);

CREATE POLICY "auth write declaracoes" ON declaracoes
  FOR ALL TO authenticated USING (true) WITH CHECK (true);

CREATE POLICY "anon insert declaracoes" ON declaracoes
  FOR INSERT TO anon WITH CHECK (
    status = 'rascunho'
    AND aprovada_at IS NULL
    AND transmitida_at IS NULL
  );
