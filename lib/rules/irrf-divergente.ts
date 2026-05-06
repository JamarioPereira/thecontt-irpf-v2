// KB ref: .claude/kb/irpf/concepts/malha-fina-sonegacao.md#irrf-divergente
// Causa #4 de malha fina: 15.1% — RFB cruza DIRF vs DAA

import type { AnaliseInput, RegraResultado, Severidade } from './types';
import { THRESHOLDS } from './thresholds';

type Divergencia = {
  fontePagadora: string | null;
  cnpjFonte: string | null;
  irrfDeclarado: number;
  irrfComprovante: number;
  diff: number;
  percentual: number;
};

export function irrfDivergente(input: AnaliseInput): RegraResultado {
  const divergencias: Divergencia[] = [];
  const informesAnexados = input.documentos.filter((d) => d.categoria === 'informe_rendimentos');

  if (informesAnexados.length === 0) {
    // Sem informes para cruzar — se houver IRRF declarado, emite info
    const totalIrrf = input.rendimentos.reduce((sum, r) => sum + parseFloat(r.irrfPago), 0);
    if (totalIrrf > 0) {
      return {
        codigo: 'IRRF_DIVERGENTE',
        severidade: 'info',
        mensagem: `R$ ${totalIrrf.toFixed(2)} de IRRF declarados sem informes de rendimentos para cruzamento`,
        evidencias: { totalIrrf, informesAnexados: 0 },
        referenciaKb: 'concepts/malha-fina-sonegacao.md#irrf-divergente',
      };
    }
    return {
      codigo: 'IRRF_DIVERGENTE',
      severidade: 'verde',
      mensagem: 'Sem informes de rendimentos para cruzamento de IRRF',
      evidencias: {},
      referenciaKb: 'concepts/malha-fina-sonegacao.md#irrf-divergente',
    };
  }

  // Cruzar rendimentos com parsed data dos informes
  for (const rendimento of input.rendimentos) {
    if (!rendimento.cnpjFonte) continue;

    const informeCorrespondente = informesAnexados.find((doc) => {
      const parsed = doc.parsedData as Record<string, unknown> | null;
      return parsed?.cnpjFonte === rendimento.cnpjFonte;
    });

    if (!informeCorrespondente?.parsedData) continue;

    const parsed = informeCorrespondente.parsedData as Record<string, unknown>;
    const irrfDoc = parseFloat(String(parsed.irrf ?? '0'));
    const irrfDecl = parseFloat(rendimento.irrfPago);
    const diff = Math.abs(irrfDecl - irrfDoc);
    const pct = diff / Math.max(irrfDoc, 1);

    if (diff > THRESHOLDS.IRRF_DIFF_ABSOLUTA || pct > THRESHOLDS.IRRF_DIFF_PERCENTUAL) {
      divergencias.push({
        fontePagadora: rendimento.fontePagadora,
        cnpjFonte: rendimento.cnpjFonte,
        irrfDeclarado: irrfDecl,
        irrfComprovante: irrfDoc,
        diff,
        percentual: pct,
      });
    }
  }

  if (divergencias.length === 0) {
    return {
      codigo: 'IRRF_DIVERGENTE',
      severidade: 'verde',
      mensagem: `IRRF cruzado com ${informesAnexados.length} informe(s) — nenhuma divergência encontrada`,
      evidencias: { informesAnexados: informesAnexados.length },
      referenciaKb: 'concepts/malha-fina-sonegacao.md#irrf-divergente',
    };
  }

  const maxDiff = Math.max(...divergencias.map((d) => d.diff));
  const severidade: Severidade = maxDiff > THRESHOLDS.IRRF_CRITICO ? 'vermelho' : 'amarelo';

  return {
    codigo: 'IRRF_DIVERGENTE',
    severidade,
    mensagem: `${divergencias.length} divergência(s) de IRRF detectada(s) — máximo de R$ ${maxDiff.toFixed(2)}`,
    evidencias: { divergencias },
    referenciaKb: 'concepts/malha-fina-sonegacao.md#irrf-divergente',
  };
}
