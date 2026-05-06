import { describe, it, expect } from 'vitest';
import { gerarChecklist } from '@/lib/checklist/gerar-checklist';

describe('gerarChecklist', () => {
  it('sem respostas → checklist vazio', () => {
    const result = gerarChecklist({}, []);
    expect(result.totalEsperado).toBe(0);
    expect(result.completo).toBe(true);
  });

  it('salário declarado → informe_rendimentos esperado', () => {
    const result = gerarChecklist({ recebeu_salario_pj: 'sim' }, []);
    expect(result.itens.some((i) => i.categoria === 'informe_rendimentos')).toBe(true);
    expect(result.completo).toBe(false);
  });

  it('salário com informe presente → completo', () => {
    const result = gerarChecklist(
      { recebeu_salario_pj: 'sim' },
      ['informe_rendimentos'],
    );
    expect(result.completo).toBe(true);
    expect(result.totalPresente).toBe(1);
  });

  it('despesas médicas → recibo_medico obrigatório + plano_saude opcional', () => {
    const result = gerarChecklist({ tem_despesas_medicas: 'sim' }, []);
    const recibo = result.itens.find((i) => i.categoria === 'recibo_medico');
    const plano = result.itens.find((i) => i.categoria === 'plano_saude');
    expect(recibo?.obrigatorio).toBe(true);
    expect(plano?.obrigatorio).toBe(false);
  });

  it('sem resposta Sim → item não aparece no checklist', () => {
    const result = gerarChecklist({ tem_despesas_medicas: 'nao' }, []);
    expect(result.itens.find((i) => i.categoria === 'recibo_medico')).toBeUndefined();
  });

  it('múltiplas seções sim → vários itens esperados', () => {
    const respostas = {
      recebeu_salario_pj: 'sim',
      tem_despesas_medicas: 'sim',
      tem_previdencia_privada: 'sim',
    };
    const result = gerarChecklist(respostas, []);
    expect(result.totalEsperado).toBeGreaterThanOrEqual(3);
    expect(result.completo).toBe(false);
  });

  it('totalFaltando = totalEsperado - totalPresente', () => {
    const respostas = { recebeu_salario_pj: 'sim', tem_atividade_autonoma: 'sim' };
    const result = gerarChecklist(respostas, ['informe_rendimentos']);
    expect(result.totalFaltando).toBe(result.totalEsperado - result.totalPresente);
  });
});
