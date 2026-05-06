ALTER TABLE clientes ENABLE ROW LEVEL SECURITY;

CREATE POLICY "auth read clientes" ON clientes
  FOR SELECT TO authenticated USING (true);

CREATE POLICY "auth write clientes" ON clientes
  FOR ALL TO authenticated USING (true) WITH CHECK (true);

CREATE POLICY "anon insert clientes" ON clientes
  FOR INSERT TO anon WITH CHECK (
    anonimizado_at IS NULL
  );
