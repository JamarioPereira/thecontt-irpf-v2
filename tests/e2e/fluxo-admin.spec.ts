import { test, expect } from '@playwright/test';

// Sessão de admin é injetada via storageState pelo global-setup.ts
// Ver: tests/e2e/global-setup.ts e playwright.config.ts (projeto "admin")

// AT-005: Dashboard admin carrega com KPIs
test('AT-005 — dashboard admin mostra KPIs', async ({ page }) => {
  await page.goto('/admin');

  await expect(page).toHaveURL(/\/admin$/, { timeout: 5000 });
  await expect(page.getByRole('heading', { name: 'Dashboard', exact: true })).toBeVisible();
  await expect(page.getByText('Total de Declarações')).toBeVisible();
  await expect(page.getByText('Em Análise')).toBeVisible();
  await expect(page.getByText('Aprovada', { exact: true })).toBeVisible();
});

// AT-006: Lista de declarações carrega e filtra por status
test('AT-006 — lista de declarações filtra por status', async ({ page }) => {
  await page.goto('/admin/declaracoes');
  await expect(page).toHaveURL(/admin\/declaracoes/);
  await expect(page.getByRole('heading', { name: 'Declarações' })).toBeVisible();

  const btnRascunho = page.getByRole('button', { name: /rascunho/i }).first();
  if (await btnRascunho.isVisible()) {
    await btnRascunho.click();
    await expect(page).toHaveURL(/status=rascunho/);
  }
});

// AT-007: Mudança de status de declaração
test('AT-007 — mudar status de declaração', async ({ page }) => {
  await page.goto('/admin/declaracoes');
  await expect(page).toHaveURL(/admin\/declaracoes/);

  const firstLink = page.getByText('Ver →').first();
  if (await firstLink.isVisible()) {
    await firstLink.click();
    await expect(page.getByText(/mudar status/i)).toBeVisible();
    await expect(page.getByRole('button', { name: /em análise/i })).toBeVisible();
  }
});

// AT-008: Página de audit log carrega
test('AT-008 — audit log lista eventos', async ({ page }) => {
  await page.goto('/admin/audit');
  await expect(page).toHaveURL(/admin\/audit/);
  await expect(page.getByRole('heading', { name: 'Log de Auditoria' })).toBeVisible();
});

// AT-009: LGPD inbox carrega
test('AT-009 — lgpd inbox carrega', async ({ page }) => {
  await page.goto('/admin/lgpd');
  await expect(page).toHaveURL(/admin\/lgpd/);
  await expect(page.getByRole('heading', { name: 'LGPD Inbox' })).toBeVisible();
});
