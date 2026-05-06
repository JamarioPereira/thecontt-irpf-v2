import { z } from 'zod';

export const SimNaoSchema = z.enum(['sim', 'nao']);
export type SimNao = z.infer<typeof SimNaoSchema>;

export const SecaoEmpregadorSchema = z.object({
  teve_emprego_formal: SimNaoSchema,
  recebeu_pro_labore: SimNaoSchema,
  teve_multiplos_empregadores: SimNaoSchema,
});

export const SecaoRendimentosVariaveisSchema = z.object({
  tem_atividade_autonoma: SimNaoSchema,
  recebeu_aluguel: SimNaoSchema,
  tem_aplicacoes_financeiras: SimNaoSchema,
  recebeu_pensao: SimNaoSchema,
  recebeu_heranca_doacao: SimNaoSchema,
});

export const SecaoRendimentosExteriorSchema = z.object({
  tem_renda_exterior: SimNaoSchema,
  tem_conta_exterior: SimNaoSchema,
  tem_criptoativos: SimNaoSchema,
});

export const SecaoDeducoesSchema = z.object({
  tem_despesas_medicas: SimNaoSchema,
  tem_dependentes: SimNaoSchema,
  tem_instrucao: SimNaoSchema,
  tem_previdencia_privada: SimNaoSchema,
  pagou_pensao_alimenticia: SimNaoSchema,
});

export const SecaoPatrimonioSchema = z.object({
  adquiriu_imovel: SimNaoSchema,
  vendeu_imovel: SimNaoSchema,
  adquiriu_veiculo: SimNaoSchema,
  tem_investimentos_maiores: SimNaoSchema,
});

export const SecaoEspeciaisSchema = z.object({
  recebeu_indenizacao: SimNaoSchema,
  recebeu_participacao_lucros: SimNaoSchema,
  fez_operacoes_bolsa: SimNaoSchema,
});

export const RespostasFormularioSchema = z.object({
  empregador: SecaoEmpregadorSchema,
  rendimentos_variaveis: SecaoRendimentosVariaveisSchema,
  rendimentos_exterior: SecaoRendimentosExteriorSchema,
  deducoes: SecaoDeducoesSchema,
  patrimonio: SecaoPatrimonioSchema,
  especiais: SecaoEspeciaisSchema,
});

export type RespostasFormulario = z.infer<typeof RespostasFormularioSchema>;

export const SecoesFormularioSchema = z.object({
  recebeu_salario_pj: SimNaoSchema,
  recebeu_aluguel: SimNaoSchema,
  tem_aplicacoes_financeiras: SimNaoSchema,
  recebeu_pensao: SimNaoSchema,
  tem_atividade_autonoma: SimNaoSchema,
  tem_previdencia_privada: SimNaoSchema,
  tem_bens_imoveis: SimNaoSchema,
  tem_dependentes: SimNaoSchema,
  tem_despesas_medicas: SimNaoSchema,
  tem_despesas_instrucao: SimNaoSchema,
  tem_outros_rendimentos: SimNaoSchema,
});

export type SecoesFormulario = z.infer<typeof SecoesFormularioSchema>;

export const DadosPessoaisSchema = z.object({
  nomeCompleto: z.string().min(3).max(200),
  cpf: z.string().regex(/^\d{11}$|^\d{3}\.\d{3}\.\d{3}-\d{2}$/, 'CPF inválido'),
  email: z.string().email(),
  telefone: z.string().regex(/^\+?[\d\s\-()]{8,20}$/).optional(),
  consentimentoLgpd: z.literal(true, {
    errorMap: () => ({ message: 'Consentimento LGPD obrigatório' }),
  }),
  consentimentoLgpdVersao: z.string().default('v1.0'),
});

export type DadosPessoais = z.infer<typeof DadosPessoaisSchema>;

export const ConsentimentoSchema = z.object({
  aceito_termos: z.literal(true, { errorMap: () => ({ message: 'Consentimento obrigatório' }) }),
  versao_termo: z.string().default('1.0'),
});

export const FormularioCompletoSchema = SecoesFormularioSchema
  .merge(DadosPessoaisSchema)
  .merge(ConsentimentoSchema);

export type FormularioCompleto = z.infer<typeof FormularioCompletoSchema>;

export const FormularioSectionadoSchema = z.object({
  dadosPessoais: DadosPessoaisSchema,
  respostas: RespostasFormularioSchema,
});

export type FormularioSectionado = z.infer<typeof FormularioSectionadoSchema>;
