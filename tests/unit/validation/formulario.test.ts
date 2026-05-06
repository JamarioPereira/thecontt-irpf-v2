import { describe, it, expect } from 'vitest';
import { SecoesFormularioSchema, DadosPessoaisSchema, FormularioCompletoSchema } from '@/lib/validation/formulario';

describe('SecoesFormularioSchema', () => {
  it('aceita todos campos sim/nao', () => {
    const data = {
      recebeu_salario_pj: 'sim',
      recebeu_aluguel: 'nao',
      tem_aplicacoes_financeiras: 'nao',
      recebeu_pensao: 'nao',
      tem_atividade_autonoma: 'sim',
      tem_previdencia_privada: 'nao',
      tem_bens_imoveis: 'sim',
      tem_dependentes: 'nao',
      tem_despesas_medicas: 'nao',
      tem_despesas_instrucao: 'nao',
      tem_outros_rendimentos: 'nao',
    };
    expect(() => SecoesFormularioSchema.parse(data)).not.toThrow();
  });

  it('rejeita valor inválido', () => {
    expect(() =>
      SecoesFormularioSchema.parse({ recebeu_salario_pj: 'talvez' })
    ).toThrow();
  });
});

describe('DadosPessoaisSchema', () => {
  const base = {
    nomeCompleto: 'João Silva',
    cpf: '12345678901',
    email: 'joao@example.com',
    consentimentoLgpd: true as const,
  };

  it('aceita dados válidos', () => {
    expect(() => DadosPessoaisSchema.parse(base)).not.toThrow();
  });

  it('aceita CPF formatado', () => {
    expect(() => DadosPessoaisSchema.parse({ ...base, cpf: '123.456.789-01' })).not.toThrow();
  });

  it('rejeita CPF inválido', () => {
    expect(() => DadosPessoaisSchema.parse({ ...base, cpf: '1234' })).toThrow();
  });

  it('rejeita email inválido', () => {
    expect(() => DadosPessoaisSchema.parse({ ...base, email: 'not-an-email' })).toThrow();
  });

  it('rejeita consentimento false', () => {
    expect(() => DadosPessoaisSchema.parse({ ...base, consentimentoLgpd: false })).toThrow();
  });
});
