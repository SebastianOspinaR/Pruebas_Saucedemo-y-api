import { defineConfig, devices } from '@playwright/test';
import { defineBddConfig, cucumberReporter } from 'playwright-bdd';

/**
 * Gherkin (.feature) + POM, ejecutado por Playwright Test mediante playwright-bdd:
 *   `bddgen` convierte los .feature en specs (en .features-gen/) y luego corre `playwright test`.
 *
 *  - project "ui"  -> SauceDemo        (ui/features + ui/steps + ui/pages)
 *  - project "api" -> Restful Booker   (api/features + api/steps)
 *  - project "pipeline-demo" -> falla intencional, solo si FORCE_FAILURE=true
 */
const uiTestDir = defineBddConfig({
  language: 'es',
  features: 'ui/features/**/*.feature',
  steps: ['ui/steps/**/*.ts', 'ui/fixtures.ts'],
  outputDir: '.features-gen/ui',
});

const apiTestDir = defineBddConfig({
  language: 'es',
  features: 'api/features/**/*.feature',
  steps: ['api/steps/**/*.ts', 'api/fixtures.ts'],
  outputDir: '.features-gen/api',
});

export default defineConfig({
  fullyParallel: true,
  forbidOnly: !!process.env.CI,
  retries: process.env.CI ? 1 : 0,
  workers: process.env.CI ? 2 : undefined,
  globalSetup: './api/global-setup.ts',
  reporter: [
    ['list'],
    ['html', { outputFolder: 'reports/html', open: 'never' }],
    ['junit', { outputFile: 'reports/junit/results.xml' }],
    cucumberReporter('html', { outputFile: 'reports/cucumber/report.html' }),
  ],
  outputDir: 'reports/test-results',
  use: {
    trace: 'retain-on-failure',
    screenshot: 'only-on-failure',
    video: 'retain-on-failure',
  },
  projects: [
    {
      name: 'ui',
      testDir: uiTestDir,
      use: {
        ...devices['Desktop Chrome'],
        baseURL: process.env.UI_BASE_URL ?? 'https://www.saucedemo.com',
        actionTimeout: 10_000,
        navigationTimeout: 30_000,
      },
    },
    {
      name: 'api',
      testDir: apiTestDir,
      timeout: 60_000,
      use: {
        baseURL: process.env.API_BASE_URL ?? 'https://restful-booker.herokuapp.com',
      },
    },
    {
      name: 'pipeline-demo',
      testDir: './pipeline/demo',
      use: { ...devices['Desktop Chrome'] },
    },
  ],
});
