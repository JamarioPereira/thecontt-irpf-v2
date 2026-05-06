'use client';

import { useState, useTransition } from 'react';
import { marcarDocsCompletos, marcarDaaPreenchida } from '@/app/actions/admin/checkmarks';

const CATEGORIA_LABEL: Record<string, string> = {
  informe_rendimentos: 'Informe de Rendimentos',
  recibo_medico: 'Recibo Médico / Saúde',
  plano_saude: 'Plano de Saúde',
  comprovante_pagamento: 'Comprovante de Pagamento',
  escritura_imovel: 'Escritura de Imóvel',
  nota_fiscal_veiculo: 'Nota Fiscal de Veículo',
  carne_leao: 'Carnê-Leão',
  extrato_corretora: 'Extrato de Corretora',
  informe_previdencia: 'Informe de Previdência',
  comprovante_instrucao: 'Comprovante de Instrução',
  outros: 'Outros Documentos',
};

// Maps actual stored flat keys to expected document categories
const RESPOSTA_PARA_CATEGORIA: Array<{ respostaKey: string; categorias: string[] }> = [
  { respostaKey: 'recebeu_salario_pj',      categorias: ['informe_rendimentos'] },
  { respostaKey: 'tem_despesas_medicas',    categorias: ['recibo_medico', 'plano_saude'] },
  { respostaKey: 'tem_previdencia_privada', categorias: ['informe_previdencia'] },
  { respostaKey: 'tem_atividade_autonoma',  categorias: ['carne_leao'] },
  { respostaKey: 'tem_bens_imoveis',        categorias: ['escritura_imovel'] },
  { respostaKey: 'tem_aplicacoes_financeiras', categorias: ['extrato_corretora'] },
  { respostaKey: 'tem_despesas_instrucao',  categorias: ['comprovante_instrucao'] },
];

interface Doc {
  id: string;
  categoria: string;
  nomeOriginal: string;
}

interface Props {
  declaracaoId: string;
  documentos: Doc[];
  respostas: Record<string, string>;
  docsCompletos: boolean;
  daaPreenchida: boolean;
}

export default function ChecklistDocs({ declaracaoId, documentos, respostas, docsCompletos, daaPreenchida }: Props) {
  const [isPending, startTransition] = useTransition();
  const [docsOk, setDocsOk] = useState(docsCompletos);
  const [daaOk, setDaaOk] = useState(daaPreenchida);

  const categoriaPresente = new Set(documentos.map((d) => d.categoria));

  const categoriaEsperada = new Set<string>();
  for (const { respostaKey, categorias } of RESPOSTA_PARA_CATEGORIA) {
    if (respostas[respostaKey] === 'sim') {
      categorias.forEach((c) => categoriaEsperada.add(c));
    }
  }

  const itens = Array.from(categoriaEsperada).map((cat) => ({
    categoria: cat,
    label: CATEGORIA_LABEL[cat] ?? cat,
    presente: categoriaPresente.has(cat),
  }));

  function toggle(field: 'docs' | 'daa') {
    startTransition(async () => {
      if (field === 'docs') {
        const next = !docsOk;
        setDocsOk(next);
        await marcarDocsCompletos({ declaracaoId, value: next });
      } else {
        const next = !daaOk;
        setDaaOk(next);
        await marcarDaaPreenchida({ declaracaoId, value: next });
      }
    });
  }

  return (
    <div>
      <div style={{ marginBottom: '0.75rem' }}>
        {itens.length === 0 ? (
          <p style={{ fontSize: '0.875rem', color: 'var(--color-text-muted)' }}>
            Sem documentos esperados com base nas respostas.
          </p>
        ) : (
          <div style={{ display: 'flex', flexDirection: 'column', gap: '0.4rem' }}>
            {itens.map(({ categoria, label, presente }) => (
              <div key={categoria} style={{ display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
                <span style={{ fontSize: '1rem' }}>{presente ? '✅' : '❌'}</span>
                <span style={{
                  fontSize: '0.85rem',
                  color: presente ? 'var(--color-text)' : 'var(--color-text-muted)',
                }}>
                  {label}
                </span>
              </div>
            ))}
          </div>
        )}
      </div>

      <div style={{ display: 'flex', gap: '0.5rem', borderTop: '1px solid var(--color-border)', paddingTop: '0.75rem' }}>
        <CheckmarkToggle label="Docs Completos" value={docsOk} onChange={() => toggle('docs')} disabled={isPending} />
        <CheckmarkToggle label="DAA Preenchida" value={daaOk} onChange={() => toggle('daa')} disabled={isPending} />
      </div>
    </div>
  );
}

function CheckmarkToggle({ label, value, onChange, disabled }: { label: string; value: boolean; onChange: () => void; disabled: boolean }) {
  return (
    <button
      onClick={onChange}
      disabled={disabled}
      style={{
        padding: '0.3rem 0.75rem',
        borderRadius: '0.375rem',
        border: `1px solid ${value ? '#22c55e' : 'var(--color-border)'}`,
        background: value ? 'rgba(34,197,94,0.12)' : 'transparent',
        color: value ? '#22c55e' : 'var(--color-text-muted)',
        cursor: 'pointer',
        fontSize: '0.8rem',
        opacity: disabled ? 0.6 : 1,
      }}
    >
      {value ? '✅' : '⏳'} {label}
    </button>
  );
}
