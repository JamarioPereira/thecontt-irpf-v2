'use server';

import { createClient } from '@/lib/supabase/server';
import { analisarDeclaracao } from '@/lib/rules/index';
import { writeAuditLog } from '@/lib/audit/log';
import { AnalisarRiscosInputSchema } from '@/lib/validation/declaracao';
import { revalidatePath } from 'next/cache';

export async function analisarRiscos(input: unknown) {
  const parsed = AnalisarRiscosInputSchema.parse(input);

  const supabase = await createClient();
  const { data: { user } } = await supabase.auth.getUser();
  if (!user) throw new Error('UNAUTHORIZED');

  const resultado = await analisarDeclaracao(parsed.declaracaoId, user.id);

  await writeAuditLog({
    actorId: user.id,
    actorRole: 'authenticated',
    action: 'declaracao.analisada',
    resourceType: 'declaracao',
    resourceId: parsed.declaracaoId,
    metadataJson: {
      riscoGeral: resultado.riscoGeral,
      tempoMs: resultado.tempoMs,
      alertas: resultado.regras.filter((r) => r.severidade !== 'verde').length,
    },
  });

  revalidatePath(`/admin/declaracoes/${parsed.declaracaoId}`);
  return resultado;
}
