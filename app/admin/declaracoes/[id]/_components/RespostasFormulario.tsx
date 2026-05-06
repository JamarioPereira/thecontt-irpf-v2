'use client';

const PERGUNTAS: Array<{ key: string; label: string; secao: string }> = [
  { key: 'recebeu_salario_pj', label: 'Recebeu salário ou pro-labore', secao: 'Renda' },
  { key: 'tem_atividade_autonoma', label: 'Atividade autônoma (carnê-leão)', secao: 'Renda' },
  { key: 'recebeu_aluguel', label: 'Recebeu aluguel', secao: 'Renda' },
  { key: 'tem_aplicacoes_financeiras', label: 'Tem aplicações financeiras', secao: 'Renda' },
  { key: 'recebeu_pensao', label: 'Recebeu pensão alimentícia', secao: 'Renda' },
  { key: 'tem_outros_rendimentos', label: 'Outros rendimentos (herança, exterior, bônus)', secao: 'Renda' },
  { key: 'tem_despesas_medicas', label: 'Despesas médicas', secao: 'Deduções' },
  { key: 'tem_dependentes', label: 'Dependentes', secao: 'Deduções' },
  { key: 'tem_despesas_instrucao', label: 'Despesas de instrução', secao: 'Deduções' },
  { key: 'tem_previdencia_privada', label: 'Previdência privada (PGBL/INSS)', secao: 'Deduções' },
  { key: 'tem_bens_imoveis', label: 'Possui imóveis ou bens patrimoniais', secao: 'Patrimônio' },
];

interface Props {
  respostas: Record<string, string>;
}

export default function RespostasFormulario({ respostas }: Props) {
  if (!respostas || Object.keys(respostas).length === 0) {
    return <p style={{ color: 'var(--color-text-muted)', fontSize: '0.875rem' }}>Sem respostas registradas.</p>;
  }

  const secoes = Array.from(new Set(PERGUNTAS.map((p) => p.secao)));

  return (
    <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '0.75rem' }}>
      {secoes.map((secao) => (
        <div
          key={secao}
          style={{
            background: 'var(--color-bg)',
            border: '1px solid var(--color-border)',
            borderRadius: '0.375rem',
            padding: '0.75rem',
          }}
        >
          <div style={{ fontWeight: 600, fontSize: '0.8rem', marginBottom: '0.5rem', color: 'var(--color-accent)' }}>
            {secao}
          </div>
          {PERGUNTAS.filter((p) => p.secao === secao).map((p) => {
            const resposta = respostas[p.key];
            const isSim = resposta === 'sim';
            return (
              <div key={p.key} style={{ display: 'flex', justifyContent: 'space-between', marginBottom: '0.25rem' }}>
                <span style={{ fontSize: '0.78rem', color: 'var(--color-text-muted)' }}>{p.label}</span>
                <span style={{
                  fontSize: '0.78rem',
                  fontWeight: 500,
                  color: isSim ? '#22c55e' : resposta === 'nao' ? 'var(--color-text-muted)' : 'var(--color-text)',
                }}>
                  {resposta === 'sim' ? 'Sim' : resposta === 'nao' ? 'Não' : resposta ?? '—'}
                </span>
              </div>
            );
          })}
        </div>
      ))}
    </div>
  );
}
