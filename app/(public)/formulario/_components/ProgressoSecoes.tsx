import { Progress } from '@/components/ui/progress';

interface ProgressoSecoesProps {
  atual: number;
  total: number;
  labels: string[];
}

export function ProgressoSecoes({ atual, total, labels }: ProgressoSecoesProps) {
  const pct = Math.round(((atual - 1) / total) * 100);
  return (
    <div className="mb-6">
      <div className="flex justify-between items-center mb-2">
        <span className="text-sm" style={{ color: 'var(--color-text-muted)' }}>
          Etapa {atual} de {total}
        </span>
        <span className="text-sm font-medium" style={{ color: 'var(--color-accent)' }}>
          {pct}%
        </span>
      </div>
      <Progress value={pct} />
      {labels[atual - 1] && (
        <p className="mt-2 text-sm font-medium" style={{ color: 'var(--color-text)' }}>
          {labels[atual - 1]}
        </p>
      )}
    </div>
  );
}
