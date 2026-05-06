// KB ref: .claude/kb/irpf/concepts/malha-fina-sonegacao.md#evolucao-patrimonial
// Caso Nathalia: R$ 250k delta + R$ 0 renda → VERMELHO
// Threshold: delta patrimonial > renda total = risco crítico

import type { AnaliseInput, RegraResultado } from './types';
import { THRESHOLDS } from './thresholds';

export function patrimonioVsRenda(input: AnaliseInput): RegraResultado {
  const totalBens31 = input.bens.reduce((sum, b) => sum + parseFloat(b.valor3112), 0);
  const totalBensAnt = input.bens.reduce((sum, b) => sum + parseFloat(b.valor3112Anterior), 0);
  const deltaPatrimonial = totalBens31 - totalBensAnt;

  if (deltaPatrimonial <= 0) {
    return {
      codigo: 'PATRIMONIO_VS_RENDA',
      severidade: 'verde',
      mensagem: 'Sem aumento patrimonial no exercício',
      evidencias: { deltaPatrimonial, totalBens31, totalBensAnt },
      referenciaKb: 'concepts/malha-fina-sonegacao.md#evolucao-patrimonial',
    };
  }

  const rendaTributavel = input.rendimentos
    .filter((r) => r.tipo === 'tributavel')
    .reduce((sum, r) => sum + parseFloat(r.valorRecebido), 0);

  const rendaIsenta = input.rendimentos
    .filter((r) => r.tipo === 'isento')
    .reduce((sum, r) => sum + parseFloat(r.valorRecebido), 0);

  const rendaExclusiva = input.rendimentos
    .filter((r) => r.tipo === 'exclusivo')
    .reduce((sum, r) => sum + parseFloat(r.valorRecebido), 0);

  const rendaTotal = rendaTributavel + rendaIsenta + rendaExclusiva;

  // Caso Nathalia: aumento patrimonial sem qualquer renda declarada
  if (rendaTotal === 0 && deltaPatrimonial > THRESHOLDS.PATRIMONIO_DELTA_MIN) {
    return {
      codigo: 'PATRIMONIO_VS_RENDA',
      severidade: 'vermelho',
      mensagem: `Aumento patrimonial de R$ ${deltaPatrimonial.toFixed(2)} sem qualquer renda declarada (padrão "caso Nathalia" — malha fina automática)`,
      evidencias: {
        deltaPatrimonial,
        rendaTotal,
        rendaTributavel,
        bensEnvolvidos: input.bens.map((b) => ({
          descricao: b.descricao,
          deltaItem: parseFloat(b.valor3112) - parseFloat(b.valor3112Anterior),
        })),
      },
      referenciaKb: 'concepts/malha-fina-sonegacao.md#evolucao-patrimonial',
    };
  }

  const razao = deltaPatrimonial / Math.max(rendaTotal, 1);

  if (razao > THRESHOLDS.PATRIMONIO_RATIO_CRITICO) {
    return {
      codigo: 'PATRIMONIO_VS_RENDA',
      severidade: 'vermelho',
      mensagem: `Aumento patrimonial (R$ ${deltaPatrimonial.toFixed(2)}) excede renda total declarada (R$ ${rendaTotal.toFixed(2)}) — RFB cruza automaticamente`,
      evidencias: { deltaPatrimonial, rendaTotal, razao: razao.toFixed(2) },
      referenciaKb: 'concepts/malha-fina-sonegacao.md#evolucao-patrimonial',
    };
  }

  if (razao > THRESHOLDS.PATRIMONIO_RATIO_ATENCAO) {
    return {
      codigo: 'PATRIMONIO_VS_RENDA',
      severidade: 'amarelo',
      mensagem: `Aumento patrimonial alto (${(razao * 100).toFixed(0)}% da renda total) — verificar origem dos recursos`,
      evidencias: { deltaPatrimonial, rendaTotal, razao: razao.toFixed(2) },
      referenciaKb: 'concepts/malha-fina-sonegacao.md#evolucao-patrimonial',
    };
  }

  return {
    codigo: 'PATRIMONIO_VS_RENDA',
    severidade: 'verde',
    mensagem: `Aumento patrimonial (R$ ${deltaPatrimonial.toFixed(2)}) compatível com renda declarada`,
    evidencias: { deltaPatrimonial, rendaTotal, razao: razao.toFixed(2) },
    referenciaKb: 'concepts/malha-fina-sonegacao.md#evolucao-patrimonial',
  };
}
