import { NextRequest, NextResponse } from 'next/server';
import { createClient } from '@/lib/supabase/server';
import { db } from '@/lib/db/client';
import { documentos, declaracoes } from '@/db/schema';
import { eq } from 'drizzle-orm';
import { z } from 'zod';
import { MAX_SIZE_BYTES, ALLOWED_MIMES } from '@/lib/validation/upload';

export async function POST(req: NextRequest) {
  try {
    const form = await req.formData();
    const declaracaoId = z.string().uuid().parse(form.get('declaracaoId'));
    const categoria = z.string().min(2).max(50).parse(form.get('categoria'));
    const file = form.get('file');

    if (!(file instanceof File)) {
      return NextResponse.json({ error: 'Arquivo não encontrado' }, { status: 400 });
    }
    if (file.size > MAX_SIZE_BYTES) {
      return NextResponse.json({ error: 'Arquivo muito grande (máximo 10 MB)' }, { status: 413 });
    }
    if (!ALLOWED_MIMES.includes(file.type as typeof ALLOWED_MIMES[number])) {
      return NextResponse.json({ error: 'Tipo de arquivo não permitido (use PDF, JPG ou PNG)' }, { status: 415 });
    }

    const decl = await db.query.declaracoes.findFirst({ where: eq(declaracoes.id, declaracaoId) });
    if (!decl || decl.status !== 'rascunho') {
      return NextResponse.json({ error: 'Declaração inválida ou já fechada' }, { status: 403 });
    }

    const supabase = await createClient();
    const storagePath = `${declaracaoId}/${Date.now()}-${file.name}`;
    const buf = Buffer.from(await file.arrayBuffer());

    const { error: storageError } = await supabase.storage
      .from('documentos-cliente')
      .upload(storagePath, buf, { contentType: file.type, upsert: false });

    if (storageError) {
      return NextResponse.json({ error: storageError.message }, { status: 500 });
    }

    await db.insert(documentos).values({
      declaracaoId,
      categoria,
      nomeOriginal: file.name,
      storagePath,
      bucket: 'documentos-cliente',
      mimeType: file.type,
      sizeBytes: file.size,
      enviadoPor: 'cliente',
    });

    return NextResponse.json({ ok: true, path: storagePath });
  } catch (err) {
    if (err instanceof z.ZodError) {
      return NextResponse.json({ error: 'Dados inválidos', details: err.errors }, { status: 422 });
    }
    console.error('[upload-cliente]', err);
    return NextResponse.json({ error: 'Erro interno' }, { status: 500 });
  }
}
