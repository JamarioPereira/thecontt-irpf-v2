import { describe, it, expect } from 'vitest';
import { normalizeCpf, hashCpf } from '@/lib/crypto/cpf';

describe('normalizeCpf', () => {
  it('remove máscara', () => {
    expect(normalizeCpf('123.456.789-09')).toBe('12345678909');
  });

  it('mantém dígitos puros', () => {
    expect(normalizeCpf('12345678909')).toBe('12345678909');
  });

  it('remove espaços e traços extras', () => {
    expect(normalizeCpf(' 123 456 789 09 ')).toBe('12345678909');
  });
});

describe('hashCpf', () => {
  it('retorna string hexadecimal de 64 chars (SHA-256)', () => {
    const h = hashCpf('12345678909');
    expect(typeof h).toBe('string');
    expect(h).toHaveLength(64);
    expect(/^[0-9a-f]+$/.test(h)).toBe(true);
  });

  it('mesmo CPF → mesmo hash (determinístico)', () => {
    expect(hashCpf('12345678909')).toBe(hashCpf('12345678909'));
  });

  it('CPFs diferentes → hashes diferentes', () => {
    expect(hashCpf('12345678909')).not.toBe(hashCpf('98765432100'));
  });
});
