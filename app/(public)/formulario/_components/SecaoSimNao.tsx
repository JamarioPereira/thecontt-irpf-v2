'use client';
import { Card, CardHeader, CardTitle, CardContent } from '@/components/ui/card';

export interface Pergunta {
  campo: string;
  label: string;
  descricao?: string;
}

interface SecaoSimNaoProps {
  titulo: string;
  perguntas: Pergunta[];
  valores: Record<string, 'sim' | 'nao' | undefined>;
  onChange: (campo: string, valor: 'sim' | 'nao') => void;
}

export function SecaoSimNao({ titulo, perguntas, valores, onChange }: SecaoSimNaoProps) {
  return (
    <Card>
      <CardHeader>
        <CardTitle>{titulo}</CardTitle>
      </CardHeader>
      <CardContent>
        <div className="flex flex-col gap-4">
          {perguntas.map((p) => (
            <div key={p.campo}>
              <p className="text-sm font-medium mb-2" style={{ color: 'var(--color-text)' }}>{p.label}</p>
              {p.descricao && (
                <p className="text-xs mb-2" style={{ color: 'var(--color-text-muted)' }}>{p.descricao}</p>
              )}
              <div className="flex gap-3">
                {(['sim', 'nao'] as const).map((opcao) => {
                  const selecionado = valores[p.campo] === opcao;
                  return (
                    <button
                      key={opcao}
                      type="button"
                      onClick={() => onChange(p.campo, opcao)}
                      className="px-5 py-2 rounded-lg border text-sm font-medium transition-all"
                      style={{
                        background: selecionado
                          ? opcao === 'sim' ? 'rgba(99,102,241,0.2)' : 'rgba(239,68,68,0.1)'
                          : 'var(--color-surface-2)',
                        borderColor: selecionado
                          ? opcao === 'sim' ? 'var(--color-accent)' : 'var(--color-danger)'
                          : 'var(--color-border)',
                        color: selecionado
                          ? opcao === 'sim' ? 'var(--color-accent)' : 'var(--color-danger)'
                          : 'var(--color-text-muted)',
                      }}
                    >
                      {opcao === 'sim' ? 'Sim' : 'Não'}
                    </button>
                  );
                })}
              </div>
            </div>
          ))}
        </div>
      </CardContent>
    </Card>
  );
}
