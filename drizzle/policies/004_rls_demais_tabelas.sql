-- rendimentos
ALTER TABLE rendimentos ENABLE ROW LEVEL SECURITY;

CREATE POLICY "auth full rendimentos" ON rendimentos
  FOR ALL TO authenticated USING (true) WITH CHECK (true);

-- deducoes
ALTER TABLE deducoes ENABLE ROW LEVEL SECURITY;

CREATE POLICY "auth full deducoes" ON deducoes
  FOR ALL TO authenticated USING (true) WITH CHECK (true);

-- dependentes
ALTER TABLE dependentes ENABLE ROW LEVEL SECURITY;

CREATE POLICY "auth full dependentes" ON dependentes
  FOR ALL TO authenticated USING (true) WITH CHECK (true);

-- bens_patrimonio
ALTER TABLE bens_patrimonio ENABLE ROW LEVEL SECURITY;

CREATE POLICY "auth full bens_patrimonio" ON bens_patrimonio
  FOR ALL TO authenticated USING (true) WITH CHECK (true);

-- documentos
ALTER TABLE documentos ENABLE ROW LEVEL SECURITY;

CREATE POLICY "auth full documentos" ON documentos
  FOR ALL TO authenticated USING (true) WITH CHECK (true);

CREATE POLICY "anon insert documentos" ON documentos
  FOR INSERT TO anon WITH CHECK (enviado_por = 'cliente');

-- analise_resultados
ALTER TABLE analise_resultados ENABLE ROW LEVEL SECURITY;

CREATE POLICY "auth full analise_resultados" ON analise_resultados
  FOR ALL TO authenticated USING (true) WITH CHECK (true);

-- regras_aplicadas
ALTER TABLE regras_aplicadas ENABLE ROW LEVEL SECURITY;

CREATE POLICY "auth full regras_aplicadas" ON regras_aplicadas
  FOR ALL TO authenticated USING (true) WITH CHECK (true);
