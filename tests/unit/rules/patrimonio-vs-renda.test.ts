import { describe, it, expect } from 'vitest';
import { patrimonioVsRenda } from '@/lib/rules/patrimonio-vs-renda';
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

describe('patrimonioVsRenda', () => {
  it('sem bens → verde', () => {
    const result = patrimonioVsRenda({ ...baseInput, bens: [] });
    expect(result.severidade).toBe('verde');
  });

  it('sem delta patrimonial → verde', () => {
    const result = patrimonioVsRenda({
      ...baseInput,
      bens: [{
        id: '1', grupo: '11', codigo: '11', descricao: 'Imóvel',
        valor3112Anterior: '300000', valor3112: '300000', localizacaoPais: 'BR',
      }],
    });
    expect(result.severidade).toBe('verde');
  });

  // Caso Nathalia: R$ 250k delta + R$ 0 renda → VERMELHO obrigatório
  it('CASO NATHALIA: delta R$ 250k + renda R$ 0 → vermelho', () => {
    const result = patrimonioVsRenda({
      ...baseInput,
      bens: [{
        id: '1', grupo: '11', codigo: '11', descricao: 'Imóvel',
        valor3112Anterior: '0', valor3112: '250000', localizacaoPais: 'BR',
      }],
      rendimentos: [], // renda zero
    });
    expect(result.severidade).toBe('vermelho');
    expect(result.mensagem).toContain('Nathalia');
  });

  it('delta > renda total → vermelho', () => {
    const result = patrimonioVsRenda({
      ...baseInput,
      bens: [{
        id: '1', grupo: '11', codigo: '11', descricao: 'Imóvel',
        valor3112Anterior: '0', valor3112: '500000', localizacaoPais: 'BR',
      }],
      rendimentos: [{
        id: '1', tipo: 'tributavel', codigoFicha: '01',
        fontePagadora: 'Empresa', cnpjFonte: null,
        valorRecebido: '100000', irrfPago: '10000',
        descricao: null, origem: 'formulario', documentoId: null,
      }],
    });
    expect(result.severidade).toBe('vermelho');
  });

  it('delta = 70% da renda → amarelo', () => {
    const result = patrimonioVsRenda({
      ...baseInput,
      bens: [{
        id: '1', grupo: '11', codigo: '11', descricao: 'Imóvel',
        valor3112Anterior: '100000', valor3112: '175000', localizacaoPais: 'BR',
      }],
      rendimentos: [{
        id: '1', tipo: 'tributavel', codigoFicha: '01',
        fontePagadora: 'Empresa', cnpjFonte: null,
        valorRecebido: '100000', irrfPago: '10000',
        descricao: null, origem: 'formulario', documentoId: null,
      }],
    });
    expect(result.severidade).toBe('amarelo');
  });

  it('delta = 50% da renda → verde', () => {
    const result = patrimonioVsRenda({
      ...baseInput,
      bens: [{
        id: '1', grupo: '11', codigo: '11', descricao: 'Imóvel',
        valor3112Anterior: '100000', valor3112: '150000', localizacaoPais: 'BR',
      }],
      rendimentos: [{
        id: '1', tipo: 'tributavel', codigoFicha: '01',
        fontePagadora: 'Empresa', cnpjFonte: null,
        valorRecebido: '100000', irrfPago: '10000',
        descricao: null, origem: 'formulario', documentoId: null,
      }],
    });
    expect(result.severidade).toBe('verde');
  });
});
