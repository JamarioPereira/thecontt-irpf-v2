'use server';

import { createClient } from '@/lib/supabase/server';
import { db } from '@/lib/db/client';
import { clientes, lgpdSolicitacoes } from '@/db/schema';
import { eq, sql } from 'drizzle-orm';
import { writeAuditLog } from '@/lib/audit/log';
import { z } from 'zod';
import { revalidatePath } from 'next/cache';

const ProcessarLgpdSchema = z.object({
  solicitacaoId: z.string().uuid(),
  clienteId: z.string().uuid(),
  tipo: z.enum(['exclusao', 'retificacao', 'portabilidade', 'restricao']),
});

export async function processarLgpd(input: unknown) {
  const parsed = ProcessarLgpdSchema.parse(input);

  const supabase = await createClient();
  const { data: { user } } = await supabase.auth.getUser();
  if (!user) throw new Error('UNAUTHORIZED');

  if (parsed.tipo === 'exclusao') {
    await db.update(clientes)
      .set({
        nomeCompleto: 'ANONIMIZADO',
        cpfEncrypted: sql`gen_random_bytes(16)`,
        cpfHash: sql`encode(gen_random_bytes(32), 'hex')`,
        email: 'anonimizado@thecontt.internal',
        telefone: null,
        anonimizadoAt: new Date(),
        updatedAt: new Date(),
      })
      .where(eq(clientes.id, parsed.clienteId));
  }

  await db.update(lgpdSolicitacoes)
    .set({
      status: 'concluida',
      concluidaEm: new Date(),
      processadaPor: user.id,
    })
    .where(eq(lgpdSolicitacoes.id, parsed.solicitacaoId));

  await writeAuditLog({
    actorId: user.id,
    actorRole: 'authenticated',
    action: `lgpd.${parsed.tipo}_processado`,
    resourceType: 'cliente',
    resourceId: parsed.clienteId,
    metadataJson: { solicitacaoId: parsed.solicitacaoId, tipo: parsed.tipo },
  });

  revalidatePath('/admin/lgpd');
  return { ok: true };
}
