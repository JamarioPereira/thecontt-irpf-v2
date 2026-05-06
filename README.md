# theContt IRPF Analyzer v2

Plataforma interna theContt para recepção, controle e análise de declarações IRPF 2026.

## Stack

- **Next.js 15** (App Router) + React 19
- **Supabase** (Postgres + Auth + Storage)
- **Drizzle ORM** + postgres-js
- **Tailwind v4** + shadcn/ui (new-york, dark)
- **Zod** + Server Actions
- **Vercel** (deploy + edge)

## Setup inicial

### 1. Pré-requisitos

- Node.js >= 20
- Conta Supabase (projeto criado)
- Conta Vercel (opcional para dev local)

### 2. Instalar dependências

```bash
npm install
```

### 3. Variáveis de ambiente

Copie `.env.example` para `.env.local` e preencha todos os valores:

```bash
cp .env.example .env.local
```

Variáveis obrigatórias:

| Variável | Onde encontrar |
|---|---|
| `NEXT_PUBLIC_SUPABASE_URL` | Supabase Dashboard > Settings > API |
| `NEXT_PUBLIC_SUPABASE_ANON_KEY` | Supabase Dashboard > Settings > API |
| `SUPABASE_SERVICE_ROLE_KEY` | Supabase Dashboard > Settings > API |
| `DATABASE_URL` | Supabase Dashboard > Settings > Database > Connection string (modo `Transaction`) |
| `CPF_ENCRYPTION_KEY` | Gerar: `openssl rand -base64 32` |
| `CPF_HASH_SECRET` | Gerar: `openssl rand -base64 32` |
| `NEXT_PUBLIC_SITE_URL` | URL do projeto (Vercel ou `http://localhost:3000`) |

### 4. Banco de dados

#### 4a. Habilitar extensões e configurar schema

Execute no Supabase SQL Editor (na ordem):

```sql
-- 1. Extensões
\i drizzle/policies/001_enable_pgcrypto.sql

-- 2. Drizzle migrations (via CLI, não via SQL direto)
```

#### 4b. Gerar e aplicar migrations Drizzle

```bash
npm run db:generate   # gera SQL em drizzle/migrations/
npm run db:migrate    # aplica no banco (usa DATABASE_URL)
```

#### 4c. Aplicar RLS policies

Execute os arquivos SQL na ordem no Supabase SQL Editor:

```
drizzle/policies/002_rls_clientes.sql
drizzle/policies/003_rls_declaracoes.sql
drizzle/policies/004_rls_demais_tabelas.sql
drizzle/policies/005_rls_audit_lgpd.sql
drizzle/policies/099_storage_policies.sql
```

### 5. Rodar em desenvolvimento

```bash
npm run dev
```

Abrir [http://localhost:3000](http://localhost:3000).

## Deploy (Vercel)

```bash
# Via CLI
npx vercel --prod

# Ou: push para main com integração GitHub ativada
git push origin main
```

Configure as mesmas variáveis de `.env.local` no painel Vercel > Settings > Environment Variables.

## Comandos úteis

| Comando | Descrição |
|---|---|
| `npm run dev` | Dev server com Turbopack |
| `npm run build` | Build de produção |
| `npm run db:generate` | Gera migrations Drizzle |
| `npm run db:migrate` | Aplica migrations |
| `npm run db:studio` | Drizzle Studio (GUI) |
| `npm run test` | Vitest unit tests |
| `npm run test:e2e` | Playwright E2E |

## Estrutura de ondas

| Onda | Foco |
|---|---|
| **1 (atual)** | Setup, schema, RLS, auth, env |
| **2** | Portal público (formulário 11 seções + upload) |
| **3** | Painel admin (lista, detalhe, mudança de status) |
| **4** | Engine de regras IRPF (4 regras + testes) |
| **5** | LGPD + audit + polish + deploy |
| **6 (v2)** | Chat IA com Claude (Anthropic SDK) |

## Convenções

- **Server Actions** para mutations originadas de forms internos
- **Route Handlers** apenas para upload multipart e webhooks externos
- **RLS** é a fronteira primária de autorização (Defence in depth)
- CPF sempre criptografado em repouso (pgcrypto) + hash HMAC para busca
- Sem comentários inline — código autoexplicativo
