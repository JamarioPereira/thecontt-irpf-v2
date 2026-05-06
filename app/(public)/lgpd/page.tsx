'use client';
import { useState } from 'react';
import { Card, CardHeader, CardTitle, CardContent } from '@/components/ui/card';
import { Input } from '@/components/ui/input';
import { Button } from '@/components/ui/button';
import { solicitarLgpd } from '@/app/actions/lgpd';

export default function LgpdPage() {
  const [cpf, setCpf] = useState('');
  const [tipo, setTipo] = useState('exclusao');
  const [descricao, setDescricao] = useState('');
  const [loading, setLoading] = useState(false);
  const [sucesso, setSucesso] = useState(false);

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setLoading(true);
    try {
      await solicitarLgpd({ cpf, tipo: tipo as 'acesso' | 'correcao' | 'exclusao' | 'portabilidade' | 'revogacao', descricao });
      setSucesso(true);
    } finally {
      setLoading(false);
    }
  }

  return (
    <div style={{ maxWidth: '640px', margin: '3rem auto', padding: '1rem' }}>
      <h1 style={{ fontSize: '1.5rem', fontWeight: 700, marginBottom: '0.5rem', color: 'var(--color-text)' }}>
        Privacidade e LGPD
      </h1>
      <p style={{ color: 'var(--color-text-muted)', marginBottom: '2rem', fontSize: '0.9rem' }}>
        Seus dados são tratados com base no consentimento explícito. Você pode solicitar acesso, correção, exclusão ou portabilidade a qualquer momento.
      </p>

      {sucesso ? (
        <Card>
          <CardContent>
            <p style={{ color: 'var(--color-success)', textAlign: 'center', padding: '1rem' }}>
              ✅ Solicitação registrada. Nossa equipe responderá em até 15 dias úteis.
            </p>
          </CardContent>
        </Card>
      ) : (
        <Card>
          <CardHeader><CardTitle>Fazer solicitação LGPD</CardTitle></CardHeader>
          <CardContent>
            <form onSubmit={handleSubmit} className="flex flex-col gap-4">
              <div>
                <label className="text-sm mb-1 block" style={{ color: 'var(--color-text)' }}>CPF *</label>
                <Input value={cpf} onChange={(e) => setCpf(e.target.value)} placeholder="000.000.000-00" required />
              </div>
              <div>
                <label className="text-sm mb-1 block" style={{ color: 'var(--color-text)' }}>Tipo de solicitação *</label>
                <select
                  value={tipo}
                  onChange={(e) => setTipo(e.target.value)}
                  className="w-full rounded-lg border px-3 py-2 text-sm"
                  style={{ background: 'var(--color-surface)', color: 'var(--color-text)', borderColor: 'var(--color-border)' }}
                >
                  <option value="acesso">Acesso aos dados</option>
                  <option value="correcao">Correção de dados</option>
                  <option value="exclusao">Exclusão de dados</option>
                  <option value="portabilidade">Portabilidade</option>
                  <option value="revogacao">Revogação de consentimento</option>
                </select>
              </div>
              <div>
                <label className="text-sm mb-1 block" style={{ color: 'var(--color-text)' }}>Descrição (opcional)</label>
                <textarea
                  value={descricao}
                  onChange={(e) => setDescricao(e.target.value)}
                  rows={3}
                  className="w-full rounded-lg border px-3 py-2 text-sm"
                  style={{ background: 'var(--color-surface)', color: 'var(--color-text)', borderColor: 'var(--color-border)' }}
                />
              </div>
              <Button type="submit" loading={loading}>Enviar solicitação</Button>
            </form>
          </CardContent>
        </Card>
      )}
    </div>
  );
}
