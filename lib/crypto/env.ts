import { z } from 'zod';

const envSchema = z.object({
  DATABASE_URL: z.string().min(1),
  NEXT_PUBLIC_SUPABASE_URL: z.string().url(),
  NEXT_PUBLIC_SUPABASE_ANON_KEY: z.string().min(1),
  SUPABASE_SERVICE_ROLE_KEY: z.string().min(1),
  CPF_ENCRYPTION_KEY: z.string().min(16),
  CPF_HASH_SECRET: z.string().min(16),
  NEXT_PUBLIC_SITE_URL: z.string().url().default('https://declaracoes.thecontt.com.br'),
  RULES_TIMEOUT_MS: z.coerce.number().int().positive().default(3000),
  MAX_UPLOAD_BYTES: z.coerce.number().int().positive().default(10485760),
  SIGNED_URL_TTL_SECONDS: z.coerce.number().int().positive().default(600),
  ANTHROPIC_API_KEY: z.string().optional(),
});

export type Env = z.infer<typeof envSchema>;

function parseEnv(): Env {
  const result = envSchema.safeParse(process.env);
  if (!result.success) {
    const missing = result.error.issues.map((i) => i.path.join('.')).join(', ');
    throw new Error(`Missing or invalid environment variables: ${missing}`);
  }
  return result.data;
}

export const env = parseEnv();
