import { db } from '@/lib/db/client';
import { documentos } from '@/db/schema';
import { eq } from 'drizzle-orm';

export async function getDocumentosByDeclaracao(declaracaoId: string) {
  return db.query.documentos.findMany({
    where: eq(documentos.declaracaoId, declaracaoId),
    orderBy: (d, { asc }) => [asc(d.categoria)],
  });
}

export async function getDocumentoById(id: string) {
  return db.query.documentos.findFirst({
    where: eq(documentos.id, id),
  });
}
