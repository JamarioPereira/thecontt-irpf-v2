'use server';

import { z } from 'zod';
import { db } from '@/lib/db/client';
import { clientes, declaracoes } from '@/db/schema';
import { eq } from 'drizzle-orm';
import { normalizeCpf, hashCpf, encryptCpfSql } from '@/lib/crypto/cpf';
import { writeAuditLog } from '@/lib/audit/log';
import { SecoesFormularioSchema } from '@/lib/validation/formulario';

const WizardInputSchema = SecoesFormularioSchema.extend({
  nome_completo: z.string().min(3).max(200),
  cpf: z.string().min(11),
  email: z.string().email(),
  telefone: z.string().optional(),
  aceito_termos: z.literal(true),
  versao_termo: z.string().default('1.0'),
});

export async function enviarFormulario(input: unknown) {
  const parsed = WizardInputSchema.parse(input);

  const cpfNorm = normalizeCpf(parsed.cpf);
  const cpfHash = hashCpf(cpfNorm);
  const cpfEncrypted = await encryptCpfSql(cpfNorm);

  const existing = await db.query.clientes.findFirst({ where: eq(clientes.cpfHash, cpfHash) });

  let clienteId: string;
  const now = new Date();

  if (existing) {
    clienteId = existing.id;
    await db.update(clientes)
      .set({
        nomeCompleto: parsed.nome_completo,
        email: parsed.email,
        telefone: parsed.telefone ?? null,
        updatedAt: now,
      })
      .where(eq(clientes.id, clienteId));
  } else {
    const [novoCliente] = await db.insert(clientes).values({
      nomeCompleto: parsed.nome_completo,
      cpfEncrypted,
      cpfHash,
      email: parsed.email,
      telefone: parsed.telefone ?? null,
      consentimentoLgpdAt: now,
      consentimentoLgpdVersao: parsed.versao_termo,
    }).returning({ id: clientes.id });
    clienteId = novoCliente!.id;
  }

  const respostasFormulario = {
    recebeu_salario_pj: parsed.recebeu_salario_pj,
    recebeu_aluguel: parsed.recebeu_aluguel,
    tem_aplicacoes_financeiras: parsed.tem_aplicacoes_financeiras,
    recebeu_pensao: parsed.recebeu_pensao,
    tem_atividade_autonoma: parsed.tem_atividade_autonoma,
    tem_previdencia_privada: parsed.tem_previdencia_privada,
    tem_bens_imoveis: parsed.tem_bens_imoveis,
    tem_dependentes: parsed.tem_dependentes,
    tem_despesas_medicas: parsed.tem_despesas_medicas,
    tem_despesas_instrucao: parsed.tem_despesas_instrucao,
    tem_outros_rendimentos: parsed.tem_outros_rendimentos,
  };

  const [decl] = await db.insert(declaracoes).values({
    clienteId,
    exercicio: 2026,
    anoCalendario: 2025,
    status: 'rascunho',
    respostasFormulario,
    enviadoPeloClienteAt: now,
  }).returning({ id: declaracoes.id });

  const declId = decl!.id;

  await writeAuditLog({
    actorRole: 'anon',
    action: 'declaracao.criada',
    resourceType: 'declaracao',
    resourceId: declId,
    metadataJson: { clienteId, exercicio: 2026 },
  });

  return { declaracaoId: declId };
}
