import { describe, it, expect } from 'vitest';
import { omissaoRendimentos } from '@/lib/rules/omissao-rendimentos';
import type { AnaliseInput } from '@/lib/rules/types';

const baseInput: AnaliseInput = {
  declaracaoId: 'test-id',
  respostas: {},
  rendimentos: [],
  deducoes: [],
  dependentes: [],
  bens: [],
  documentos: [],
};

describe('omissaoRendimentos', () => {
  it('retorna verde quando nenhuma seção Sim', () => {
    const result = omissaoRendimentos({ ...baseInput, respostas: {} });
    expect(result.severidade).toBe('verde');
    expect(result.codigo).toBe('OMISSAO_RENDIMENTOS');
  });

  it('aluguel declarado mas sem rendimento → vermelho', () => {
    const result = omissaoRendimentos({
      ...baseInput,
      respostas: { recebeu_aluguel: 'sim' },
      rendimentos: [],
    });
    expect(result.severidade).toBe('vermelho');
    const evid = result.evidencias as { mismatches: Array<{ tipo: string }> };
    expect(evid.mismatches.some((m) => m.tipo === 'aluguel_nao_declarado')).toBe(true);
  });

  it('aluguel declarado com rendimento correspondente → verde', () => {
    const result = omissaoRendimentos({
      ...baseInput,
      respostas: { recebeu_aluguel: 'sim' },
      rendimentos: [{
        id: '1', tipo: 'tributavel', codigoFicha: '06',
        fontePagadora: 'Locatário', cnpjFonte: null,
        valorRecebido: '12000', irrfPago: '0',
        descricao: 'Aluguel', origem: 'formulario', documentoId: null,
      }],
    });
    expect(result.severidade).toBe('verde');
  });

  it('autônomo sem carnê-leão → vermelho', () => {
    const result = omissaoRendimentos({
      ...baseInput,
      respostas: { tem_atividade_autonoma: 'sim' },
      documentos: [],
    });
    expect(result.severidade).toBe('vermelho');
    const evid = result.evidencias as { mismatches: Array<{ tipo: string }> };
    expect(evid.mismatches.some((m) => m.tipo === 'autonomo_sem_carne_leao')).toBe(true);
  });

  it('autônomo com carnê-leão → verde', () => {
    const result = omissaoRendimentos({
      ...baseInput,
      respostas: { tem_atividade_autonoma: 'sim' },
      documentos: [{ id: '1', categoria: 'carne_leao', bucket: 'docs', enviadoPor: 'cliente', parsedData: null }],
    });
    expect(result.severidade).toBe('verde');
  });

  it('aplicações sem rendimento correspondente → amarelo', () => {
    const result = omissaoRendimentos({
      ...baseInput,
      respostas: { tem_aplicacoes_financeiras: 'sim' },
      rendimentos: [],
    });
    expect(result.severidade).toBe('amarelo');
  });

  it('múltiplos problemas → max severidade (vermelho)', () => {
    const result = omissaoRendimentos({
      ...baseInput,
      respostas: {
        recebeu_aluguel: 'sim',       // vermelho
        tem_atividade_autonoma: 'sim', // vermelho
        tem_aplicacoes_financeiras: 'sim', // amarelo
      },
      rendimentos: [],
      documentos: [],
    });
    expect(result.severidade).toBe('vermelho');
  });
});
