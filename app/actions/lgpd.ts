'use server';

import { z } from 'zod';
import { db } from '@/lib/db/client';
import { clientes, lgpdSolicitacoes } from '@/db/schema';
import { eq } from 'drizzle-orm';
import { hashCpf, normalizeCpf } from '@/lib/crypto/cpf';
import { writeAuditLog } from '@/lib/audit/log';

const SolicitarLgpdSchema = z.object({
  cpf: z.string().min(11),
  tipo: z.enum(['acesso', 'correcao', 'exclusao', 'portabilidade', 'revogacao']),
  descricao: z.string().max(1000).optional(),
});

export async function solicitarLgpd(input: unknown) {
  const parsed = SolicitarLgpdSchema.parse(input);
  const cpfHash = hashCpf(normalizeCpf(parsed.cpf));

  const cliente = await db.query.clientes.findFirst({ where: eq(clientes.cpfHash, cpfHash) });
  if (!cliente) {
    return { ok: true };
  }

  const [sol] = await db.insert(lgpdSolicitacoes).values({
    clienteId: cliente.id,
    tipo: parsed.tipo,
    descricao: parsed.descricao ?? null,
  }).returning({ id: lgpdSolicitacoes.id });

  await writeAuditLog({
    actorRole: 'anon',
    action: 'lgpd.solicitacao.criada',
    resourceType: 'lgpd_solicitacao',
    resourceId: sol!.id,
    metadataJson: { tipo: parsed.tipo, clienteId: cliente.id },
  });

  return { ok: true };
}
