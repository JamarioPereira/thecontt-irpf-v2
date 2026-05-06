import { NextRequest, NextResponse } from 'next/server';
import { createClient } from '@/lib/supabase/server';
import { db } from '@/lib/db/client';
import { documentos } from '@/db/schema';
import { eq } from 'drizzle-orm';

export async function GET(
  _req: NextRequest,
  { params }: { params: Promise<{ id: string }> },
) {
  const { id } = await params;

  const supabase = await createClient();
  const { data: { user } } = await supabase.auth.getUser();
  if (!user) {
    return NextResponse.json({ error: 'UNAUTHORIZED' }, { status: 401 });
  }

  const doc = await db.query.documentos.findFirst({
    where: eq(documentos.id, id),
  });
  if (!doc) {
    return NextResponse.json({ error: 'NOT_FOUND' }, { status: 404 });
  }

  const { data, error } = await supabase.storage
    .from(doc.bucket)
    .createSignedUrl(doc.storagePath, 600); // 10 minutes TTL

  if (error || !data) {
    return NextResponse.json({ error: error?.message ?? 'SIGNED_URL_FAILED' }, { status: 500 });
  }

  return NextResponse.json({ signedUrl: data.signedUrl, expiresIn: 600 });
}
