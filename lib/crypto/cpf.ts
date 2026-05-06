import { db } from '@/lib/db/client';
import { sql } from 'drizzle-orm';
import crypto from 'node:crypto';
import { env } from './env';

export function normalizeCpf(input: string): string {
  return input.replace(/\D/g, '');
}

export function hashCpf(cpf: string): string {
  return crypto
    .createHmac('sha256', env.CPF_HASH_SECRET)
    .update(normalizeCpf(cpf))
    .digest('hex');
}

export async function encryptCpfSql(cpf: string): Promise<Buffer> {
  const normalized = normalizeCpf(cpf);
  // postgres-js retorna as linhas diretamente como array (não { rows: [...] } como pg)
  const rows = await db.execute<{ enc: Buffer }>(sql`
    SELECT pgp_sym_encrypt(${normalized}::text, ${env.CPF_ENCRYPTION_KEY}::text) AS enc
  `);
  return rows[0]!.enc;
}

export async function decryptCpfSql(encrypted: Buffer): Promise<string> {
  const rows = await db.execute<{ plain: string }>(sql`
    SELECT pgp_sym_decrypt(${encrypted}::bytea, ${env.CPF_ENCRYPTION_KEY}::text) AS plain
  `);
  return rows[0]!.plain;
}

export function formatCpf(cpf: string): string {
  const digits = normalizeCpf(cpf);
  return digits.replace(/(\d{3})(\d{3})(\d{3})(\d{2})/, '$1.$2.$3-$4');
}
