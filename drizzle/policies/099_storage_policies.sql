-- Criar buckets (executar via Supabase JS SDK ou dashboard, não SQL puro)
-- As políticas abaixo assumem que os buckets foram criados como privados.

-- Bucket: documentos-cliente
INSERT INTO storage.buckets (id, name, public, file_size_limit, allowed_mime_types)
VALUES (
  'documentos-cliente',
  'documentos-cliente',
  false,
  10485760,
  ARRAY['application/pdf', 'image/jpeg', 'image/png']
) ON CONFLICT (id) DO NOTHING;

-- Bucket: dec-files
INSERT INTO storage.buckets (id, name, public, file_size_limit, allowed_mime_types)
VALUES (
  'dec-files',
  'dec-files',
  false,
  10485760,
  ARRAY['application/octet-stream']
) ON CONFLICT (id) DO NOTHING;

-- Storage policies para documentos-cliente
CREATE POLICY "auth select documentos-cliente" ON storage.objects
  FOR SELECT TO authenticated USING (bucket_id = 'documentos-cliente');

CREATE POLICY "anon insert documentos-cliente" ON storage.objects
  FOR INSERT TO anon WITH CHECK (bucket_id = 'documentos-cliente');

CREATE POLICY "auth insert documentos-cliente" ON storage.objects
  FOR INSERT TO authenticated WITH CHECK (bucket_id = 'documentos-cliente');

CREATE POLICY "auth delete documentos-cliente" ON storage.objects
  FOR DELETE TO authenticated USING (bucket_id = 'documentos-cliente');

-- Storage policies para dec-files
CREATE POLICY "auth select dec-files" ON storage.objects
  FOR SELECT TO authenticated USING (bucket_id = 'dec-files');

CREATE POLICY "auth insert dec-files" ON storage.objects
  FOR INSERT TO authenticated WITH CHECK (bucket_id = 'dec-files');

CREATE POLICY "auth delete dec-files" ON storage.objects
  FOR DELETE TO authenticated USING (bucket_id = 'dec-files');
