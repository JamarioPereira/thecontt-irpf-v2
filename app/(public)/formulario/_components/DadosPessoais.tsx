'use client';
import { Input } from '@/components/ui/input';
import { Card, CardHeader, CardTitle, CardContent } from '@/components/ui/card';
import { FormField, FormLabel } from '@/components/ui/form';

interface DadosPessoaisProps {
  valores: { nome_completo: string; cpf: string; email: string; telefone: string; aceito_termos: boolean };
  onChange: (campo: string, valor: string | boolean) => void;
  erros?: Record<string, string>;
}

export function DadosPessoais({ valores, onChange, erros = {} }: DadosPessoaisProps) {
  return (
    <Card>
      <CardHeader>
        <CardTitle>Dados pessoais</CardTitle>
      </CardHeader>
      <CardContent>
        <div className="flex flex-col gap-4">
          <FormField>
            <FormLabel htmlFor="nome_completo">Nome completo *</FormLabel>
            <Input
              id="nome_completo"
              value={valores.nome_completo}
              onChange={(e) => onChange('nome_completo', e.target.value)}
              error={erros.nome_completo}
              placeholder="Seu nome completo"
            />
          </FormField>
          <FormField>
            <FormLabel htmlFor="cpf">CPF *</FormLabel>
            <Input
              id="cpf"
              value={valores.cpf}
              onChange={(e) => onChange('cpf', e.target.value)}
              error={erros.cpf}
              placeholder="000.000.000-00"
              maxLength={14}
            />
          </FormField>
          <FormField>
            <FormLabel htmlFor="email">E-mail *</FormLabel>
            <Input
              id="email"
              type="email"
              value={valores.email}
              onChange={(e) => onChange('email', e.target.value)}
              error={erros.email}
              placeholder="seu@email.com"
            />
          </FormField>
          <FormField>
            <FormLabel htmlFor="telefone">Telefone (opcional)</FormLabel>
            <Input
              id="telefone"
              value={valores.telefone}
              onChange={(e) => onChange('telefone', e.target.value)}
              placeholder="(11) 99999-9999"
            />
          </FormField>
          <div className="pt-2 border-t" style={{ borderColor: 'var(--color-border)' }}>
            <label className="flex items-start gap-3 cursor-pointer">
              <input
                type="checkbox"
                checked={valores.aceito_termos}
                onChange={(e) => onChange('aceito_termos', e.target.checked)}
                className="mt-0.5 h-4 w-4 rounded"
                style={{ accentColor: 'var(--color-accent)' }}
              />
              <span className="text-sm" style={{ color: 'var(--color-text-muted)' }}>
                Concordo com o tratamento dos meus dados pessoais pela theContt para fins de preparação da declaração de IRPF, conforme a{' '}
                <a href="/lgpd" target="_blank" style={{ color: 'var(--color-accent)' }}>
                  Política de Privacidade
                </a>
                . *
              </span>
            </label>
            {erros.aceito_termos && (
              <p className="mt-1 text-xs" style={{ color: 'var(--color-danger)' }}>{erros.aceito_termos}</p>
            )}
          </div>
        </div>
      </CardContent>
    </Card>
  );
}
