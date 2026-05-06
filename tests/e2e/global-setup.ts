import { chromium, type FullConfig } from '@playwright/test';
import { createClient } from '@supabase/supabase-js';
import * as fs from 'fs';
import * as path from 'path';

const AUTH_FILE = path.join('tests', 'e2e', '.auth', 'admin.json');

export default async function globalSetup(config: FullConfig) {
  const adminEmail = process.env.PLAYWRIGHT_ADMIN_EMAIL;
  const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL;
  const serviceRoleKey = process.env.SUPABASE_SERVICE_ROLE_KEY;

  if (!adminEmail || !supabaseUrl || !serviceRoleKey) {
    console.log('[setup] Credenciais não configuradas — testes de admin serão ignorados.');
    return;
  }

  // Reutiliza sessão cacheada se tiver menos de 1 hora
  if (fs.existsSync(AUTH_FILE)) {
    const age = Date.now() - fs.statSync(AUTH_FILE).mtimeMs;
    if (age < 3_600_000) {
      console.log('[setup] Sessão admin reutilizada do cache.');
      return;
    }
  }

  const baseURL = config.projects[0]?.use?.baseURL ?? 'http://localhost:3000';
  const callbackURL = `${baseURL}/api/auth/callback`;

  const supabase = createClient(supabaseUrl, serviceRoleKey, {
    auth: { autoRefreshToken: false, persistSession: false },
  });

  const { data, error } = await supabase.auth.admin.generateLink({
    type: 'magiclink',
    email: adminEmail,
    options: { redirectTo: callbackURL },
  });

  if (error || !data?.properties?.action_link) {
    console.warn('[setup] Falha ao gerar link de admin:', error?.message);
    return;
  }

  console.log(`[setup] Autenticando ${adminEmail}...`);

  const browser = await chromium.launch();
  const context = await browser.newContext();
  const page = await context.newPage();

  await page.goto(data.properties.action_link);

  // Aguarda redirect para /admin (PKCE flow)
  const authenticated = await page.waitForURL(`${baseURL}/admin**`, { timeout: 10000 })
    .then(() => true)
    .catch(() => false);

  if (!authenticated) {
    // Implicit flow: Supabase colocou tokens no hash (#access_token=...&refresh_token=...)
    // em vez de usar PKCE (?code=...). Extrai e repassa ao callback como query params.
    const pageUrl = page.url();
    const hash = pageUrl.includes('#') ? pageUrl.split('#')[1]! : '';
    const hashParams = new URLSearchParams(hash);
    const accessToken = hashParams.get('access_token');
    const refreshToken = hashParams.get('refresh_token');

    if (accessToken && refreshToken) {
      console.log('[setup] Implicit flow detectado — trocando tokens via callback...');
      const tokenCallbackUrl = new URL(callbackURL);
      tokenCallbackUrl.searchParams.set('access_token', accessToken);
      tokenCallbackUrl.searchParams.set('refresh_token', refreshToken);
      tokenCallbackUrl.searchParams.set('next', '/admin');

      await page.goto(tokenCallbackUrl.toString());
      await page.waitForURL(`${baseURL}/admin**`, { timeout: 10000 }).catch(() => {
        console.warn('[setup] Ainda não chegou em /admin. URL final:', page.url());
      });
    } else {
      console.warn('[setup] Tokens não encontrados. URL:', pageUrl);
    }
  }

  console.log('[setup] URL final:', page.url());
  fs.mkdirSync(path.dirname(AUTH_FILE), { recursive: true });
  await context.storageState({ path: AUTH_FILE });
  await browser.close();
  console.log('[setup] Sessão salva em', AUTH_FILE);
}
