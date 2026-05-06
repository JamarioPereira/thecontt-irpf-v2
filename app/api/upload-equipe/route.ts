import { NextRequest, NextResponse } from 'next/server';
import { createClient } from '@/lib/supabase/server';
import { db } from '@/lib/db/client';
import { documentos, declaracoes } from '@/db/schema';
import { eq } from 'drizzle-orm';

const ALLOWED_MIMES = [
  'application/pdf',
  'image/jpeg',
  'image/png',
  'image/webp',
  'application/octet-stream', // .DEC files
];
const MAX_SIZE = 50 * 1024 * 1024; // 50MB for team uploads

export async function POST(req: NextRequest) {
  const supabase = await createClient();
  const { data: { user } } = await supabase.auth.getUser();
  if (!user) {
    return NextResponse.json({ error: 'UNAUTHORIZED' }, { status: 401 });
  }

  const formData = await req.formData();
  const file = formData.get('file') as File | null;
  const declaracaoId = formData.get('declaracaoId') as string | null;
  const categoria = formData.get('categoria') as string | null;

  if (!file || !declaracaoId || !categoria) {
    return NextResponse.json({ error: 'MISSING_FIELDS' }, { status: 400 });
  }

  if (file.size > MAX_SIZE) {
    return NextResponse.json({ error: 'FILE_TOO_LARGE' }, { status: 413 });
  }

  const mimeOk = ALLOWED_MIMES.includes(file.type) || file.name.endsWith('.dec') || file.name.endsWith('.DEC');
  if (!mimeOk) {
    return NextResponse.json({ error: 'INVALID_MIME' }, { status: 415 });
  }

  const decl = await db.query.declaracoes.findFirst({
    where: eq(declaracoes.id, declaracaoId),
  });
  if (!decl) {
    return NextResponse.json({ error: 'DECLARACAO_NOT_FOUND' }, { status: 404 });
  }

  const isDec = file.name.toLowerCase().endsWith('.dec');
  const bucket = isDec ? 'dec-files' : 'documentos-cliente';
  const ext = file.name.split('.').pop() ?? 'bin';
  const storagePath = `${declaracaoId}/${categoria}/${Date.now()}.${ext}`;

  const buffer = Buffer.from(await file.arrayBuffer());

  const { error: uploadErr } = await supabase.storage
    .from(bucket)
    .upload(storagePath, buffer, {
      contentType: file.type || 'application/octet-stream',
      upsert: false,
    });

  if (uploadErr) {
    return NextResponse.json({ error: uploadErr.message }, { status: 500 });
  }

  const [doc] = await db.insert(documentos).values({
    declaracaoId,
    categoria,
    nomeOriginal: file.name,
    storagePath,
    bucket,
    mimeType: file.type || 'application/octet-stream',
    sizeBytes: file.size,
    enviadoPor: 'equipe',
    expected: true,
  }).returning();

  return NextResponse.json({ documentoId: doc!.id, storagePath });
}
