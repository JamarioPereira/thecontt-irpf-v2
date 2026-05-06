// KB ref: .claude/kb/irpf/concepts/malha-fina-sonegacao.md#omissao
// Causa #2 de malha fina: 30.8% das retenções

import type { AnaliseInput, RegraResultado, Severidade } from './types';
import { THRESHOLDS } from './thresholds';

type Mismatch = {
  tipo: string;
  severidade: Severidade;
  detalhe: string;
};

export function omissaoRendimentos(input: AnaliseInput): RegraResultado {
  const mismatches: Mismatch[] = [];
  const r = input.respostas;

  const rendTributaveis = input.rendimentos.filter((x) => x.tipo === 'tributavel');
  const rendIsentos = input.rendimentos.filter((x) => x.tipo === 'isento');
  const rendExclusivos = input.rendimentos.filter((x) => x.tipo === 'exclusivo');

  // Aluguel declarado no formulário mas ausente nos rendimentos
  if (r.recebeu_aluguel === 'sim') {
    const temAluguel = rendTributaveis.some(
      (x) => x.codigoFicha === '06' || (x.descricao ?? '').toLowerCase().includes('aluguel'),
    );
    if (!temAluguel) {
      mismatches.push({
        tipo: 'aluguel_nao_declarado',
        severidade: 'vermelho',
        detalhe: 'Formulário indica aluguel recebido mas não há rendimento tributável de aluguel (código 06)',
      });
    }
  }

  // Aplicações financeiras sem rendimento correspondente
  if (r.tem_aplicacoes_financeiras === 'sim') {
    const temAplicacoes =
      rendIsentos.some((x) => x.codigoFicha === '12') ||
      rendExclusivos.some((x) => x.codigoFicha === '06');
    if (!temAplicacoes) {
      mismatches.push({
        tipo: 'aplicacoes_nao_declaradas',
        severidade: 'amarelo',
        detalhe: 'Formulário indica aplicações financeiras mas rendimentos isentos (cód. 12) ou exclusivos (cód. 06) estão ausentes',
      });
    }
  }

  // Pensão alimentícia sem rendimento isento correspondente
  if (r.recebeu_pensao === 'sim') {
    const temPensao = rendIsentos.some((x) => x.codigoFicha === '22');
    if (!temPensao) {
      mismatches.push({
        tipo: 'pensao_nao_declarada',
        severidade: 'amarelo',
        detalhe: 'Formulário indica pensão recebida mas não há rendimento isento código 22 (pensão alimentícia)',
      });
    }
  }

  // Autônomo sem carnê-leão
  if (r.tem_atividade_autonoma === 'sim') {
    const temCarneLeao = input.documentos.some((d) => d.categoria === 'carne_leao');
    if (!temCarneLeao) {
      mismatches.push({
        tipo: 'autonomo_sem_carne_leao',
        severidade: 'vermelho',
        detalhe: 'Formulário indica atividade autônoma mas nenhum documento de carnê-leão foi enviado — RFB cruza mensalmente',
      });
    }
  }

  // Outros rendimentos declarados no formulário mas sem rendimentos no banco
  if (r.tem_outros_rendimentos === 'sim' && input.rendimentos.length === 0) {
    mismatches.push({
      tipo: 'outros_rendimentos_sem_declaracao',
      severidade: 'amarelo',
      detalhe: 'Formulário indica outros rendimentos mas nenhum rendimento foi cadastrado',
    });
  }

  if (mismatches.length === 0) {
    return {
      codigo: 'OMISSAO_RENDIMENTOS',
      severidade: 'verde',
      mensagem: 'Nenhuma omissão de rendimento detectada com base nas respostas do formulário',
      evidencias: { mismatches: [] },
      referenciaKb: 'concepts/malha-fina-sonegacao.md#omissao',
    };
  }

  const sevPriority: Record<Severidade, number> = { verde: 0, info: 1, amarelo: 2, vermelho: 3 };
  const maxSev = mismatches.reduce<Severidade>((acc, m) => {
    return sevPriority[m.severidade] > sevPriority[acc] ? m.severidade : acc;
  }, 'verde');

  return {
    codigo: 'OMISSAO_RENDIMENTOS',
    severidade: maxSev,
    mensagem: `${mismatches.length} possível(is) omissão(ões) de rendimento detectada(s)`,
    evidencias: { mismatches },
    referenciaKb: 'concepts/malha-fina-sonegacao.md#omissao',
  };
}
