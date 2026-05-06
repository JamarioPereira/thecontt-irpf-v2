export const KB_IRPF = {
  MALHA_FINA: '.claude/kb/irpf/concepts/malha-fina-sonegacao.md',
  DEDUCOES: '.claude/kb/irpf/concepts/deducoes.md',
  OMISSAO: '.claude/kb/irpf/concepts/malha-fina-sonegacao.md#omissao-rendimentos',
  MEDICAS: '.claude/kb/irpf/concepts/deducoes.md#despesas-medicas',
  PATRIMONIO: '.claude/kb/irpf/concepts/malha-fina-sonegacao.md#evolucao-patrimonial',
  IRRF: '.claude/kb/irpf/concepts/malha-fina-sonegacao.md#irrf-divergente',
  QUICK_REF: '.claude/kb/irpf/quick-reference.md',
  MALHA_FINA_OMISSAO: '.claude/kb/irpf/concepts/malha-fina-sonegacao.md#omissao-rendimentos',
  MALHA_FINA_MEDICAS: '.claude/kb/irpf/concepts/deducoes.md#despesas-medicas',
  MALHA_FINA_PATRIMONIO: '.claude/kb/irpf/concepts/malha-fina-sonegacao.md#evolucao-patrimonial',
  MALHA_FINA_IRRF: '.claude/kb/irpf/concepts/malha-fina-sonegacao.md#irrf-divergente',
  DEDUCOES_MEDICAS: '.claude/kb/irpf/concepts/deducoes.md',
  RECEITA_SAUDE: '.claude/kb/irpf/concepts/malha-fina-sonegacao.md#receita-saude',
  CODIGOS_FICHAS: '.claude/kb/irpf/references/codigos-fichas-daa.yaml',
  PERGUNTAS_RESPOSTAS: '.claude/kb/irpf/references/perguntas-respostas-2026.md',
} as const;

export type KbRef = (typeof KB_IRPF)[keyof typeof KB_IRPF];
