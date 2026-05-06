import { z } from 'zod';

export const StatusDeclaracaoSchema = z.enum([
  'rascunho',
  'em_analise',
  'aprovada',
  'transmitida',
]);

export const StatusDeclaracaoEnum = StatusDeclaracaoSchema;
export type StatusDeclaracao = z.infer<typeof StatusDeclaracaoSchema>;

export const MudarStatusSchema = z.object({
  declaracaoId: z.string().uuid(),
  novoStatus: StatusDeclaracaoSchema,
  nota: z.string().max(500).optional(),
});

export const MudarStatusInputSchema = MudarStatusSchema;
export type MudarStatusInput = z.infer<typeof MudarStatusSchema>;

export const MarcarCheckmarkSchema = z.object({
  declaracaoId: z.string().uuid(),
  value: z.boolean(),
});

export const MarcarCheckmarkInputSchema = MarcarCheckmarkSchema;
export type MarcarCheckmarkInput = z.infer<typeof MarcarCheckmarkSchema>;

export const AnalisarRiscosInputSchema = z.object({
  declaracaoId: z.string().uuid(),
});

export type AnalisarRiscosInput = z.infer<typeof AnalisarRiscosInputSchema>;
