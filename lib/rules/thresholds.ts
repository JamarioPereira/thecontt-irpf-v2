// KB IRPF AC 2025 — valores extraídos de .claude/kb/irpf/quick-reference.md

export const THRESHOLDS = {
  // Tabela progressiva AC 2025
  FAIXA_ISENCAO: 28_467.20,
  FAIXA_MAX: 55_976.16,
  ALIQUOTA_MAX: 0.275,

  // Desconto simplificado
  SIMPLIFICADO_PCT: 0.20,
  SIMPLIFICADO_MAX: 16_754.34,

  // Deduções por dependente
  DEDUCAO_DEPENDENTE_ANUAL: 2_275.08,

  // Dedução instrução
  DEDUCAO_INSTRUCAO_ANUAL: 3_561.50,

  // Limite obrigatoriedade
  LIMITE_OBRIGATORIEDADE: 35_584.00,

  // Análise de riscos
  // Regra 2 — Médicas
  MEDICAS_RATIO_ATENCAO: 0.20,   // despesas médicas > 20% da renda → atenção
  MEDICAS_RATIO_CRITICO: 0.40,   // > 40% → crítico

  // Regra 3 — Patrimônio vs Renda
  PATRIMONIO_DELTA_MIN: 50_000,  // delta mínimo para alert sem renda
  PATRIMONIO_RATIO_ATENCAO: 0.70,
  PATRIMONIO_RATIO_CRITICO: 1.00,

  // Regra 4 — IRRF divergente
  IRRF_DIFF_ABSOLUTA: 100,       // R$ 100 de diferença
  IRRF_DIFF_PERCENTUAL: 0.05,    // 5% relativo
  IRRF_CRITICO: 1_000,           // R$ 1.000 = crítico

  // Frequência das causas de malha fina (KB fonte)
  // Médicas: 32.6%, Omissão: 30.8%, Outras deduções: 16%, IRRF: 15.1%
} as const;

export type Thresholds = typeof THRESHOLDS;
