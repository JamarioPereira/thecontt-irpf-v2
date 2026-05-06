import { NextRequest, NextResponse } from 'next/server';
import { createClient } from '@/lib/supabase/server';

export async function GET(request: NextRequest) {
  const requestUrl = new URL(request.url);
  const code = requestUrl.searchParams.get('code');
  const next = requestUrl.searchParams.get('next') ?? '/admin';
  const origin = requestUrl.origin;

  const supabase = await createClient();

  // PKCE flow: troca code por sessão
  if (code) {
    const { error } = await supabase.auth.exchangeCodeForSession(code);
    if (!error) return NextResponse.redirect(`${origin}${next}`);
  }

  // Implicit flow (somente fora de produção): tokens recebidos como query params
  // Usado pelo global-setup.ts dos testes E2E quando admin.generateLink retorna hash tokens
  if (process.env.NODE_ENV !== 'production') {
    const accessToken = requestUrl.searchParams.get('access_token');
    const refreshToken = requestUrl.searchParams.get('refresh_token');
    if (accessToken && refreshToken) {
      const { error } = await supabase.auth.setSession({ access_token: accessToken, refresh_token: refreshToken });
      if (!error) return NextResponse.redirect(`${origin}${next}`);
    }
  }

  return NextResponse.redirect(`${origin}/login?error=auth_callback_failed`);
}
