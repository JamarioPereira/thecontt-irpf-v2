// KB ref: .claude/kb/irpf/concepts/deducoes.md
// Causa #1 de malha fina: 32.6% — Receita Saúde cruza 100% desde 01/01/2025

import type { AnaliseInput, RegraResultado, Severidade } from './types';
import { THRESHOLDS } from './thresholds';

type Alerta = {
  tipo: string;
  severidade: Severidade;
  detalhe: string;
  valor?: number;
};

const ITENS_INDEDIUTIVEIS = ['cnh', 'aptidao', 'medicamento', 'silicone', 'vacina', 'passagem', 'academia', 'spa'];
const PLANOS_SAUDE = ['plano', 'operadora', 'unimed', 'bradesco saude', 'sulamerica', 'amil', 'notredame', 'hapvida', 'ipam'];

export function medicasInconsistentes(input: AnaliseInput): RegraResultado {
  const alertas: Alerta[] = [];

  const deducoesMedicas = input.deducoes.filter((d) => d.tipo === 'medica');
  const totalMedicas = deducoesMedicas.reduce((sum, d) => sum + parseFloat(d.valor), 0);

  if (totalMedicas === 0) {
    return {
      codigo: 'MEDICAS_INCONSISTENTES',
      severidade: 'verde',
      mensagem: 'Nenhuma despesa médica declarada',
      evidencias: { totalMedicas: 0, alertas: [] },
      referenciaKb: 'concepts/deducoes.md',
    };
  }

  const totalRT = input.rendimentos
    .filter((r) => r.tipo === 'tributavel')
    .reduce((sum, r) => sum + parseFloat(r.valorRecebido), 0);

  const totalRecibosAnexados = input.documentos.filter(
    (d) => d.categoria === 'recibo_medico' || d.categoria === 'plano_saude',
  ).length;

  // Sem recibos anexados — CRÍTICO (Receita Saúde cruza 100%)
  if (totalRecibosAnexados === 0) {
    alertas.push({
      tipo: 'medicas_sem_recibo',
      severidade: 'vermelho',
      detalhe: `R$ ${totalMedicas.toFixed(2)} em despesas médicas sem nenhum recibo/comprovante anexado. Desde 01/01/2025, RFB cruza via Receita Saúde`,
      valor: totalMedicas,
    });
  }

  // Ratio alto (> 20% da renda)
  if (totalRT > 0) {
    const ratio = totalMedicas / totalRT;
    if (ratio > THRESHOLDS.MEDICAS_RATIO_CRITICO) {
      alertas.push({
        tipo: 'medicas_acima_40pct',
        severidade: 'vermelho',
        detalhe: `Despesas médicas (${(ratio * 100).toFixed(1)}% da renda tributável) muito acima da média — alta probabilidade de malha fina`,
        valor: ratio,
      });
    } else if (ratio > THRESHOLDS.MEDICAS_RATIO_ATENCAO) {
      alertas.push({
        tipo: 'medicas_acima_20pct',
        severidade: 'amarelo',
        detalhe: `Despesas médicas representam ${(ratio * 100).toFixed(1)}% da renda tributável — RFB cruza automaticamente com Receita Saúde`,
        valor: ratio,
      });
    }
  }

  // Verificação de código de ficha e itens dedutíveis
  for (const ded of deducoesMedicas) {
    const desc = (ded.descricao ?? '').toLowerCase();
    const codigoFicha = ded.codigoFicha ?? '';

    // Plano de saúde no código 21 (médico PJ) em vez de 26
    if (codigoFicha === '21' && PLANOS_SAUDE.some((p) => desc.includes(p))) {
      alertas.push({
        tipo: 'codigo_21_para_plano',
        severidade: 'amarelo',
        detalhe: `Dedução "${ded.descricao}" parece plano de saúde (código 26) mas está no código 21 (médico PJ). P&R RFB 2026 perg. 207`,
      });
    }

    // Itens indedutíveis
    const itemIndedutivel = ITENS_INDEDIUTIVEIS.find((item) => desc.includes(item));
    if (itemIndedutivel) {
      alertas.push({
        tipo: 'item_indedutivel',
        severidade: 'vermelho',
        detalhe: `"${ded.descricao}" contém item provavelmente indedutível (${itemIndedutivel}). P&R RFB 2026 perg. 386`,
      });
    }
  }

  if (alertas.length === 0) {
    return {
      codigo: 'MEDICAS_INCONSISTENTES',
      severidade: 'verde',
      mensagem: `R$ ${totalMedicas.toFixed(2)} em despesas médicas sem inconsistências detectadas`,
      evidencias: { totalMedicas, alertas: [] },
      referenciaKb: 'concepts/deducoes.md',
    };
  }

  const sevPriority: Record<Severidade, number> = { verde: 0, info: 1, amarelo: 2, vermelho: 3 };
  const maxSev = alertas.reduce<Severidade>((acc, a) => {
    return sevPriority[a.severidade] > sevPriority[acc] ? a.severidade : acc;
  }, 'verde');

  return {
    codigo: 'MEDICAS_INCONSISTENTES',
    severidade: maxSev,
    mensagem: `${alertas.length} inconsistência(s) em despesas médicas (R$ ${totalMedicas.toFixed(2)})`,
    evidencias: { totalMedicas, totalRT, alertas },
    referenciaKb: 'concepts/deducoes.md',
  };
}
