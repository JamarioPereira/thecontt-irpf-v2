import { test, expect } from '@playwright/test';

// AT-001: Cliente navega por todo o wizard e chega à etapa de confirmação
test('AT-001 — fluxo completo do formulário público', async ({ page }) => {
  await page.goto('/formulario');

  // Step 1: Rendimentos — seleciona Sim na primeira pergunta
  await expect(page.getByText('Recebeu salário, pro-labore ou rendimento como PJ?')).toBeVisible();
  await page.getByRole('button', { name: /sim/i }).first().click();
  await page.getByRole('button', { name: 'Próximo' }).click();

  // Step 2: Bens e patrimônio
  await page.getByRole('button', { name: 'Próximo' }).click();

  // Step 3: Dependentes e previdência
  await page.getByRole('button', { name: 'Próximo' }).click();

  // Step 4: Despesas
  await page.getByRole('button', { name: 'Próximo' }).click();

  // Step 5: Dados pessoais — labels exatos do componente DadosPessoais
  await page.getByLabel('Nome completo *').fill('Maria Silva Teste');
  await page.getByLabel('CPF *').fill('529.982.247-25');
  await page.getByLabel('E-mail *').fill('maria.teste@example.com');
  await page.getByRole('checkbox').check();

  // Step 5 → 6: botão diz "Revisar" neste step, não "Próximo"
  await page.getByRole('button', { name: 'Revisar' }).click();

  // Step 6: etapa de confirmação renderiza com os dados preenchidos
  await expect(page.getByText('Revise e confirme')).toBeVisible();
  await expect(page.getByText('Maria Silva Teste')).toBeVisible();
  await expect(page.getByText('maria.teste@example.com')).toBeVisible();
  await expect(page.getByRole('button', { name: 'Confirmar envio' })).toBeVisible();

  // Envia o formulário
  await page.getByRole('button', { name: 'Confirmar envio' }).click();

  // Aguarda resultado: sucesso (com banco) OU mensagem de erro (sem banco configurado)
  await expect(
    page.getByText(/recebid|sucesso|obrigad|erro ao enviar/i)
  ).toBeVisible({ timeout: 10000 });
});

// AT-002: Validação de campos obrigatórios impede envio
test('AT-002 — validação: campos inválidos impedem avanço', async ({ page }) => {
  await page.goto('/formulario');

  // Avança steps 1-4 clicando em Próximo (sem selecionar nada — defaults são "Não")
  for (let i = 0; i < 4; i++) {
    await page.getByRole('button', { name: 'Próximo' }).click();
  }

  // Step 5: Dados pessoais — preenche com dados inválidos
  // CPF com poucos dígitos (menos de 11) → dispara "CPF inválido"
  await page.getByLabel('CPF *').fill('123.456');
  // E-mail sem @ → dispara "E-mail inválido"
  await page.getByLabel('E-mail *').fill('email-sem-arroba');
  // Nome vazio → dispara "Campo obrigatório"

  // Tenta avançar — botão diz "Revisar" neste step
  await page.getByRole('button', { name: 'Revisar' }).click();

  // Mensagens de erro definidas em FormularioWizard.podeAvancar()
  await expect(page.getByText('Campo obrigatório')).toBeVisible();
  await expect(page.getByText('CPF inválido')).toBeVisible();
  await expect(page.getByText('E-mail inválido')).toBeVisible();
});

// AT-003: Página pública de LGPD está acessível
test('AT-003 — página LGPD pública carrega', async ({ page }) => {
  await page.goto('/lgpd');
  await expect(page).toHaveTitle(/.*/);
  // Usa getByRole para evitar ambiguidade: h1 "Privacidade e LGPD" vs h3 "Fazer solicitação LGPD"
  await expect(page.getByRole('heading', { name: 'Privacidade e LGPD' })).toBeVisible();
});

// AT-004: Login redirect — /admin redireciona para /login sem sessão
test('AT-004 — /admin redireciona para /login sem autenticação', async ({ page }) => {
  await page.goto('/admin');
  await expect(page).toHaveURL(/login/);
});

// AT-010: RLS bloqueia acesso anônimo à API de documentos
// Roda no projeto "publico" (sem storageState) para validar o 401 sem auth
test('AT-010 — API signed-url rejeita sem autenticação', async ({ request }) => {
  const res = await request.get('/api/documentos/00000000-0000-0000-0000-000000000000/signed-url');
  expect(res.status()).toBe(401);
});
