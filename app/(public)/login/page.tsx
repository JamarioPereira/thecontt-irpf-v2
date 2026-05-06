'use client';
import { useState } from 'react';
import { createClient } from '@/lib/supabase/client';
import { Card, CardHeader, CardTitle, CardContent } from '@/components/ui/card';
import { Input } from '@/components/ui/input';
import { Button } from '@/components/ui/button';

export default function LoginPage() {
  const [email, setEmail] = useState('');
  const [loading, setLoading] = useState(false);
  const [sent, setSent] = useState(false);
  const [error, setError] = useState('');

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setLoading(true);
    setError('');
    const supabase = createClient();
    const { error: err } = await supabase.auth.signInWithOtp({
      email,
      options: { emailRedirectTo: `${window.location.origin}/api/auth/callback?next=/admin` },
    });
    setLoading(false);
    if (err) {
      setError(err.message);
    } else {
      setSent(true);
    }
  }

  return (
    <div style={{ maxWidth: '400px', margin: '5rem auto', padding: '1rem' }}>
      <Card>
        <CardHeader>
          <CardTitle>Acesso restrito — theContt</CardTitle>
        </CardHeader>
        <CardContent>
          {sent ? (
            <p style={{ color: 'var(--color-success)', textAlign: 'center' }}>
              ✅ Link enviado para <strong>{email}</strong>. Verifique sua caixa de entrada.
            </p>
          ) : (
            <form onSubmit={handleSubmit} className="flex flex-col gap-4">
              <Input
                type="email"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder="email@thecontt.com.br"
                required
              />
              {error && <p className="text-xs" style={{ color: 'var(--color-danger)' }}>{error}</p>}
              <Button type="submit" loading={loading} className="w-full">
                Enviar link de acesso
              </Button>
            </form>
          )}
        </CardContent>
      </Card>
    </div>
  );
}
