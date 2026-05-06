-- audit_logs: SELECT só para authenticated. INSERT para authenticated e anon. DELETE proibido (sem policy = bloqueado).
ALTER TABLE audit_logs ENABLE ROW LEVEL SECURITY;

CREATE POLICY "auth read audit_logs" ON audit_logs
  FOR SELECT TO authenticated USING (true);

CREATE POLICY "auth insert audit_logs" ON audit_logs
  FOR INSERT TO authenticated WITH CHECK (true);

CREATE POLICY "anon insert audit_logs" ON audit_logs
  FOR INSERT TO anon WITH CHECK (actor_role = 'anon');

-- lgpd_solicitacoes: anon pode inserir (formulário público); authenticated lê/escreve tudo.
ALTER TABLE lgpd_solicitacoes ENABLE ROW LEVEL SECURITY;

CREATE POLICY "auth full lgpd_solicitacoes" ON lgpd_solicitacoes
  FOR ALL TO authenticated USING (true) WITH CHECK (true);

CREATE POLICY "anon insert lgpd_solicitacoes" ON lgpd_solicitacoes
  FOR INSERT TO anon WITH CHECK (status = 'aberta');
