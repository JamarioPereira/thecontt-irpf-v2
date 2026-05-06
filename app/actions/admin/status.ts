'use server';

import { createClient } from '@/lib/supabase/server';
import { db } from '@/lib/db/client';
import { declaracoes } from '@/db/schema';
import { eq } from 'drizzle-orm';
import { writeAuditLog } from '@/lib/audit/log';
import { MudarStatusSchema } from '@/lib/validation/declaracao';
import { revalidatePath } from 'next/cache';

export async function mudarStatusDeclaracao(input: unknown) {
  const parsed = MudarStatusSchema.parse(input);

  const supabase = await createClient();
  const { data: { user } } = await supabase.auth.getUser();
  if (!user) throw new Error('UNAUTHORIZED');

  const before = await db.query.declaracoes.findFirst({
    where: eq(declaracoes.id, parsed.declaracaoId),
  });
  if (!before) throw new Error('NOT_FOUND');

  const timestamps: Record<string, Date | null> = {};
  if (parsed.novoStatus === 'aprovada' && before.status !== 'aprovada') {
    timestamps['aprovadaAt'] = new Date();
  }
  if (parsed.novoStatus === 'transmitida' && before.status !== 'transmitida') {
    timestamps['transmitidaAt'] = new Date();
  }

  await db.update(declaracoes)
    .set({
      status: parsed.novoStatus,
      updatedAt: new Date(),
      ...timestamps,
    })
    .where(eq(declaracoes.id, parsed.declaracaoId));

  await writeAuditLog({
    actorId: user.id,
    actorRole: 'authenticated',
    action: 'declaracao.status_changed',
    resourceType: 'declaracao',
    resourceId: parsed.declaracaoId,
    metadataJson: {
      statusAnterior: before.status,
      novoStatus: parsed.novoStatus,
      nota: parsed.nota,
    },
  });

  revalidatePath(`/admin/declaracoes/${parsed.declaracaoId}`);
  revalidatePath('/admin/declaracoes');
  return { ok: true };
}
