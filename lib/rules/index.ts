import { db } from '@/lib/db/client';
import { declaracoes, analiseResultados, regrasAplicadas } from '@/db/schema';
import { eq } from 'drizzle-orm';
import type { AnaliseInput, AnaliseResultado, RegraResultado, Severidade } from './types';
import { omissaoRendimentos } from './omissao-rendimentos';
import { medicasInconsistentes } from './medicas-inconsistentes';
import { patrimonioVsRenda } from './patrimonio-vs-renda';
import { irrfDivergente } from './irrf-divergente';
import { THRESHOLDS } from './thresholds';

const SEV_PRIORITY: Record<Severidade, number> = {
  verde: 0,
  info: 1,
  amarelo: 2,
  vermelho: 3,
};

function maxSeveridade(regras: RegraResultado[]): Severidade {
  return regras.reduce<Severidade>((acc, r) => {
    return SEV_PRIORITY[r.severidade] > SEV_PRIORITY[acc] ? r.severidade : acc;
  }, 'verde');
}

async function carregarInput(declaracaoId: string): Promise<AnaliseInput> {
  const decl = await db.query.declaracoes.findFirst({
    where: eq(declaracoes.id, declaracaoId),
    with: {
      rendimentos: true,
      deducoes: true,
      dependentes: true,
      bens: true,
      documentos: true,
    },
  });

  if (!decl) throw new Error(`Declaração ${declaracaoId} não encontrada`);

  return {
    declaracaoId,
    respostas: (decl.respostasFormulario as Record<string, string>) ?? {},
    rendimentos: decl.rendimentos ?? [],
    deducoes: decl.deducoes ?? [],
    dependentes: decl.dependentes ?? [],
    bens: decl.bens ?? [],
    documentos: decl.documentos ?? [],
  };
}

async function persistirAnalise(
  declaracaoId: string,
  resultados: RegraResultado[],
  riscoGeral: Severidade,
  tempoMs: number,
  executadoPor?: string,
): Promise<void> {
  const [analise] = await db
    .insert(analiseResultados)
    .values({
      declaracaoId,
      riscoGeral,
      totalRegrasExecutadas: resultados.length,
      totalAlertas: resultados.filter((r) => r.severidade !== 'verde').length,
      tempoExecucaoMs: tempoMs,
      executadoPor: executadoPor ?? null,
      resumoJson: resultados.map((r) => ({
        codigo: r.codigo,
        severidade: r.severidade,
        mensagem: r.mensagem,
      })),
    })
    .onConflictDoUpdate({
      target: analiseResultados.declaracaoId,
      set: {
        riscoGeral,
        totalRegrasExecutadas: resultados.length,
        totalAlertas: resultados.filter((r) => r.severidade !== 'verde').length,
        tempoExecucaoMs: tempoMs,
        executadoPor: executadoPor ?? null,
        executadoEm: new Date(),
        resumoJson: resultados.map((r) => ({
          codigo: r.codigo,
          severidade: r.severidade,
          mensagem: r.mensagem,
        })),
      },
    })
    .returning({ id: analiseResultados.id });

  const analiseId = analise!.id;

  // Delete and re-insert regras (clean slate on re-analysis)
  await db.delete(regrasAplicadas).where(eq(regrasAplicadas.analiseId, analiseId));

  await db.insert(regrasAplicadas).values(
    resultados.map((r) => ({
      analiseId,
      regraCodigo: r.codigo,
      severidade: r.severidade,
      mensagem: r.mensagem,
      evidenciasJson: r.evidencias,
      referenciaKb: r.referenciaKb,
    })),
  );
}

export async function analisarDeclaracao(
  declaracaoId: string,
  executadoPor?: string,
): Promise<AnaliseResultado> {
  const inicio = Date.now();

  const input = await carregarInput(declaracaoId);

  const [r1, r2, r3, r4] = await Promise.all([
    Promise.resolve(omissaoRendimentos(input)),
    Promise.resolve(medicasInconsistentes(input)),
    Promise.resolve(patrimonioVsRenda(input)),
    Promise.resolve(irrfDivergente(input)),
  ]);

  const resultados = [r1, r2, r3, r4];
  const riscoGeral = maxSeveridade(resultados);
  const tempoMs = Date.now() - inicio;

  await persistirAnalise(declaracaoId, resultados, riscoGeral, tempoMs, executadoPor);

  return { declaracaoId, riscoGeral, regras: resultados, tempoMs };
}
