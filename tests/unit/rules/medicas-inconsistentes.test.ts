import { describe, it, expect } from 'vitest';
import { medicasInconsistentes } from '@/lib/rules/medicas-inconsistentes';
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

const rendTributavel = (valor: string) => ({
  id: '1', tipo: 'tributavel', codigoFicha: '01',
  fontePagadora: 'Empresa', cnpjFonte: null,
  valorRecebido: valor, irrfPago: '0',
  descricao: null, origem: 'formulario', documentoId: null,
});

const deducaoMedica = (valor: string, descricao?: string, codigoFicha?: string) => ({
  id: '1', tipo: 'medica',
  codigoFicha: codigoFicha ?? '21',
  beneficiarioNome: null, beneficiarioCpfCnpj: null,
  valor, descricao: descricao ?? null, origem: 'formulario', documentoId: null,
});

describe('medicasInconsistentes', () => {
  it('sem despesas médicas → verde', () => {
    const result = medicasInconsistentes({ ...baseInput });
    expect(result.severidade).toBe('verde');
  });

  it('despesas médicas sem recibo → vermelho', () => {
    const result = medicasInconsistentes({
      ...baseInput,
      deducoes: [deducaoMedica('5000')],
      documentos: [],
    });
    expect(result.severidade).toBe('vermelho');
    expect(result.evidencias).toMatchObject(
      expect.objectContaining({
        alertas: expect.arrayContaining([
          expect.objectContaining({ tipo: 'medicas_sem_recibo' }),
        ]),
      }),
    );
  });

  it('despesas médicas com recibo e ratio OK → verde', () => {
    const result = medicasInconsistentes({
      ...baseInput,
      rendimentos: [rendTributavel('100000')],
      deducoes: [deducaoMedica('10000')],
      documentos: [{ id: '1', categoria: 'recibo_medico', bucket: 'docs', enviadoPor: 'cliente', parsedData: null }],
    });
    expect(result.severidade).toBe('verde');
  });

  it('ratio > 20% → amarelo', () => {
    const result = medicasInconsistentes({
      ...baseInput,
      rendimentos: [rendTributavel('100000')],
      deducoes: [deducaoMedica('25000')],
      documentos: [{ id: '1', categoria: 'recibo_medico', bucket: 'docs', enviadoPor: 'cliente', parsedData: null }],
    });
    expect(result.severidade).toBe('amarelo');
  });

  it('ratio > 40% → vermelho', () => {
    const result = medicasInconsistentes({
      ...baseInput,
      rendimentos: [rendTributavel('100000')],
      deducoes: [deducaoMedica('50000')],
      documentos: [{ id: '1', categoria: 'recibo_medico', bucket: 'docs', enviadoPor: 'cliente', parsedData: null }],
    });
    expect(result.severidade).toBe('vermelho');
  });

  it('plano de saúde no código 21 → amarelo', () => {
    const result = medicasInconsistentes({
      ...baseInput,
      rendimentos: [rendTributavel('100000')],
      deducoes: [deducaoMedica('5000', 'Unimed plano familiar', '21')],
      documentos: [{ id: '1', categoria: 'plano_saude', bucket: 'docs', enviadoPor: 'cliente', parsedData: null }],
    });
    expect(result.severidade).toBe('amarelo');
    const evid = result.evidencias as { alertas: Array<{ tipo: string }> };
    expect(evid.alertas.some((a) => a.tipo === 'codigo_21_para_plano')).toBe(true);
  });

  it('item indedutível (medicamento) → vermelho', () => {
    const result = medicasInconsistentes({
      ...baseInput,
      rendimentos: [rendTributavel('100000')],
      deducoes: [deducaoMedica('500', 'compra de medicamento farmácia')],
      documentos: [{ id: '1', categoria: 'recibo_medico', bucket: 'docs', enviadoPor: 'cliente', parsedData: null }],
    });
    expect(result.severidade).toBe('vermelho');
    const evid = result.evidencias as { alertas: Array<{ tipo: string }> };
    expect(evid.alertas.some((a) => a.tipo === 'item_indedutivel')).toBe(true);
  });
});
