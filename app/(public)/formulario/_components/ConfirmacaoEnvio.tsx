'use client';
import { Card, CardHeader, CardTitle, CardContent } from '@/components/ui/card';
import { Button } from '@/components/ui/button';

interface ConfirmacaoEnvioProps {
  resumo: {
    nome: string;
    email: string;
    secoes: Record<string, 'sim' | 'nao'>;
  };
  onConfirmar: () => Promise<void>;
  onVoltar: () => void;
  loading: boolean;
}

const LABELS: Record<string, string> = {
  recebeu_salario_pj: 'Recebe salário / pró-labore',
  recebeu_aluguel: 'Recebe aluguel',
  tem_aplicacoes_financeiras: 'Possui aplicações financeiras',
  recebeu_pensao: 'Recebe pensão alimentícia',
  tem_atividade_autonoma: 'Tem atividade autônoma',
  tem_previdencia_privada: 'Tem previdência privada',
  tem_bens_imoveis: 'Possui bens / imóveis',
  tem_dependentes: 'Possui dependentes',
  tem_despesas_medicas: 'Tem despesas médicas',
  tem_despesas_instrucao: 'Tem despesas de instrução',
  tem_outros_rendimentos: 'Tem outros rendimentos',
};

export function ConfirmacaoEnvio({ resumo, onConfirmar, onVoltar, loading }: ConfirmacaoEnvioProps) {
  return (
    <Card>
      <CardHeader>
        <CardTitle>Revise e confirme</CardTitle>
      </CardHeader>
      <CardContent>
        <div className="mb-4 p-3 rounded-lg" style={{ background: 'var(--color-surface-2)' }}>
          <p className="text-sm font-medium" style={{ color: 'var(--color-text)' }}>{resumo.nome}</p>
          <p className="text-xs" style={{ color: 'var(--color-text-muted)' }}>{resumo.email}</p>
        </div>
        <div className="flex flex-col gap-1.5 mb-6">
          {Object.entries(resumo.secoes).map(([campo, valor]) => (
            <div key={campo} className="flex justify-between text-sm">
              <span style={{ color: 'var(--color-text-muted)' }}>{LABELS[campo] ?? campo}</span>
              <span style={{ color: valor === 'sim' ? 'var(--color-success)' : 'var(--color-text-muted)' }}>
                {valor === 'sim' ? 'Sim' : 'Não'}
              </span>
            </div>
          ))}
        </div>
        <div className="flex gap-3">
          <Button variant="outline" onClick={onVoltar} disabled={loading}>Voltar</Button>
          <Button onClick={onConfirmar} loading={loading} className="flex-1">
            Confirmar envio
          </Button>
        </div>
      </CardContent>
    </Card>
  );
}
