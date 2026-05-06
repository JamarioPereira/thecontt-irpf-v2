'use server';

import { createClient } from '@/lib/supabase/server';
import { db } from '@/lib/db/client';
import { declaracoes } from '@/db/schema';
import { eq } from 'drizzle-orm';
import { writeAuditLog } from '@/lib/audit/log';
import { MarcarCheckmarkSchema } from '@/lib/validation/declaracao';
import { revalidatePath } from 'next/cache';

export async function marcarDocsCompletos(input: unknown) {
  const parsed = MarcarCheckmarkSchema.parse(input);

  const supabase = await createClient();
  const { data: { user } } = await supabase.auth.getUser();
  if (!user) throw new Error('UNAUTHORIZED');

  await db.update(declaracoes)
    .set({ docsCompletos: parsed.value, updatedAt: new Date() })
    .where(eq(declaracoes.id, parsed.declaracaoId));

  await writeAuditLog({
    actorId: user.id,
    actorRole: 'authenticated',
    action: 'declaracao.docs_completos_marcado',
    resourceType: 'declaracao',
    resourceId: parsed.declaracaoId,
    metadataJson: { value: parsed.value },
  });

  revalidatePath(`/admin/declaracoes/${parsed.declaracaoId}`);
  return { ok: true };
}

export async function marcarDaaPreenchida(input: unknown) {
  const parsed = MarcarCheckmarkSchema.parse(input);

  const supabase = await createClient();
  const { data: { user } } = await supabase.auth.getUser();
  if (!user) throw new Error('UNAUTHORIZED');

  await db.update(declaracoes)
    .set({ daaPreenchida: parsed.value, updatedAt: new Date() })
    .where(eq(declaracoes.id, parsed.declaracaoId));

  await writeAuditLog({
    actorId: user.id,
    actorRole: 'authenticated',
    action: 'declaracao.daa_preenchida_marcada',
    resourceType: 'declaracao',
    resourceId: parsed.declaracaoId,
    metadataJson: { value: parsed.value },
  });

  revalidatePath(`/admin/declaracoes/${parsed.declaracaoId}`);
  return { ok: true };
}
