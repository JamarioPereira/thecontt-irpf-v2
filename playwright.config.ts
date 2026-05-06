import { defineConfig, devices } from '@playwright/test';
import { config } from 'dotenv';
import * as fs from 'fs';

config({ path: '.env.local' });

const AUTH_FILE = 'tests/e2e/.auth/admin.json';

export default defineConfig({
  testDir: './tests/e2e',
  globalSetup: './tests/e2e/global-setup.ts',
  fullyParallel: false,
  forbidOnly: !!process.env.CI,
  retries: process.env.CI ? 1 : 0,
  workers: 1,
  reporter: 'list',
  use: {
    baseURL: process.env.PLAYWRIGHT_BASE_URL ?? 'http://localhost:3000',
    trace: 'on-first-retry',
  },
  projects: [
    // Testes públicos — sem autenticação
    {
      name: 'publico',
      use: { ...devices['Desktop Chrome'] },
      testMatch: /fluxo-cliente\.spec\.ts/,
    },
    // Testes de admin — sessão injetada via storageState (gerada pelo global-setup)
    {
      name: 'admin',
      use: {
        ...devices['Desktop Chrome'],
        storageState: fs.existsSync(AUTH_FILE) ? AUTH_FILE : undefined,
      },
      testMatch: /fluxo-admin\.spec\.ts/,
    },
  ],
  webServer: {
    command: process.env.CI ? 'npm run start' : 'npm run dev',
    url: 'http://localhost:3000',
    reuseExistingServer: !process.env.CI,
    timeout: 60000,
  },
});
