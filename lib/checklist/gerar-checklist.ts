import { RESPOSTA_PARA_DOCS, type CategoriaDoc } from './categorias';

export type ItemChecklist = CategoriaDoc & {
  presente: boolean;
};

export type ChecklistResult = {
  itens: ItemChecklist[];
  totalEsperado: number;
  totalPresente: number;
  totalFaltando: number;
  completo: boolean;
};

export function gerarChecklist(
  respostas: Record<string, string>,
  categoriasPresentes: string[],
): ChecklistResult {
  const presenteSet = new Set(categoriasPresentes);
  const vistos = new Set<string>();
  const itens: ItemChecklist[] = [];

  for (const { respostaKey, docs } of RESPOSTA_PARA_DOCS) {
    if (respostas[respostaKey] !== 'sim') continue;

    for (const doc of docs) {
      if (vistos.has(doc.categoria)) continue;
      vistos.add(doc.categoria);
      itens.push({
        ...doc,
        presente: presenteSet.has(doc.categoria),
      });
    }
  }

  const totalEsperado = itens.length;
  const totalPresente = itens.filter((i) => i.presente).length;
  const totalFaltando = totalEsperado - totalPresente;
  const obrigatoriosFaltando = itens.filter((i) => i.obrigatorio && !i.presente).length;

  return {
    itens,
    totalEsperado,
    totalPresente,
    totalFaltando,
    completo: obrigatoriosFaltando === 0,
  };
}
