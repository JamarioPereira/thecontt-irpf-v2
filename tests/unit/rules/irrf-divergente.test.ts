import { describe, it, expect } from 'vitest';
import { irrfDivergente } from '@/lib/rules/irrf-divergente';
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

describe('irrfDivergente', () => {
  it('sem informes e sem IRRF declarado → verde', () => {
    const result = irrfDivergente({ ...baseInput });
    expect(result.severidade).toBe('verde');
  });

  it('IRRF declarado sem informes para cruzar → info', () => {
    const result = irrfDivergente({
      ...baseInput,
      rendimentos: [{
        id: '1', tipo: 'tributavel', codigoFicha: '01',
        fontePagadora: 'Empresa', cnpjFonte: '11222333000144',
        valorRecebido: '100000', irrfPago: '15000',
        descricao: null, origem: 'formulario', documentoId: null,
      }],
      documentos: [],
    });
    expect(result.severidade).toBe('info');
  });

  it('IRRF cruzado e convergente → verde', () => {
    const result = irrfDivergente({
      ...baseInput,
      rendimentos: [{
        id: '1', tipo: 'tributavel', codigoFicha: '01',
        fontePagadora: 'Empresa', cnpjFonte: '11222333000144',
        valorRecebido: '100000', irrfPago: '15000',
        descricao: null, origem: 'formulario', documentoId: null,
      }],
      documentos: [{
        id: '1', categoria: 'informe_rendimentos', bucket: 'docs', enviadoPor: 'cliente',
        parsedData: { cnpjFonte: '11222333000144', irrf: 15000 },
      }],
    });
    expect(result.severidade).toBe('verde');
  });

  it('diferença de R$ 200 → amarelo', () => {
    const result = irrfDivergente({
      ...baseInput,
      rendimentos: [{
        id: '1', tipo: 'tributavel', codigoFicha: '01',
        fontePagadora: 'Empresa', cnpjFonte: '11222333000144',
        valorRecebido: '100000', irrfPago: '15200',
        descricao: null, origem: 'formulario', documentoId: null,
      }],
      documentos: [{
        id: '1', categoria: 'informe_rendimentos', bucket: 'docs', enviadoPor: 'cliente',
        parsedData: { cnpjFonte: '11222333000144', irrf: 15000 },
      }],
    });
    expect(result.severidade).toBe('amarelo');
    const evid = result.evidencias as { divergencias: Array<{ diff: number }> };
    expect(evid.divergencias[0]!.diff).toBe(200);
  });

  it('diferença de R$ 2000 → vermelho', () => {
    const result = irrfDivergente({
      ...baseInput,
      rendimentos: [{
        id: '1', tipo: 'tributavel', codigoFicha: '01',
        fontePagadora: 'Empresa', cnpjFonte: '11222333000144',
        valorRecebido: '100000', irrfPago: '17000',
        descricao: null, origem: 'formulario', documentoId: null,
      }],
      documentos: [{
        id: '1', categoria: 'informe_rendimentos', bucket: 'docs', enviadoPor: 'cliente',
        parsedData: { cnpjFonte: '11222333000144', irrf: 15000 },
      }],
    });
    expect(result.severidade).toBe('vermelho');
  });
});
