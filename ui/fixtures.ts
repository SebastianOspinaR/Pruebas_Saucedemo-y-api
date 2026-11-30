import fs from 'node:fs';
import path from 'node:path';
import { test as base, createBdd } from 'playwright-bdd';
import { LoginPage } from './pages/LoginPage';
import { InventoryPage } from './pages/InventoryPage';
import { CartPage } from './pages/CartPage';
import { CheckoutPage } from './pages/CheckoutPage';
import { Product } from './utils/products';

export interface ScenarioContext {
  cheapest?: Product;
  priciest?: Product;
  selected: Product[];
  removed?: Product;
  summary?: { subtotal: number; tax: number; total: number };
}

type SnapFn = (label?: string) => Promise<string | undefined>;

type Fixtures = {
  loginPage: LoginPage;
  inventoryPage: InventoryPage;
  cartPage: CartPage;
  checkoutPage: CheckoutPage;
  ctx: ScenarioContext;
  snap: SnapFn;
  autoEvidence: void;
};

const EVIDENCE_ROOT = path.resolve(process.cwd(), 'documentation/evidencias');

function sanitizeName(value: string): string {
  return value
    .toLowerCase()
    .replace(/[^a-z0-9-_]+/gi, '_')
    .replace(/^_+|_+$/g, '')
    .slice(0, 60);
}

export const test = base.extend<Fixtures>({
  loginPage: async ({ page }, use) => use(new LoginPage(page)),
  inventoryPage: async ({ page }, use) => use(new InventoryPage(page)),
  cartPage: async ({ page }, use) => use(new CartPage(page)),
  checkoutPage: async ({ page }, use) => use(new CheckoutPage(page)),
  ctx: async ({}, use) => use({ selected: [] }),

  snap: async ({ page }, use) => {
    const testInfo = test.info();
    let counter = 0;

    const takeSnap = async (label = 'step'): Promise<string | undefined> => {
      if (page.isClosed()) return undefined;
      counter += 1;

      const runFolder = path.join(
        EVIDENCE_ROOT,
        `run_${new Date().toISOString().slice(0, 10)}`
      );
      fs.mkdirSync(runFolder, { recursive: true });

      const testSlug = sanitizeName(testInfo.title);
      const labelSlug = sanitizeName(label);
      const status = testInfo.status ?? 'running';
      const fileName = `${String(counter).padStart(2, '0')}_${testSlug}_${labelSlug}_${status}.png`;
      const fullPath = path.join(runFolder, fileName);

      const buffer = await page.screenshot({ path: fullPath, fullPage: true });
      await testInfo.attach(fileName, {
        body: buffer,
        contentType: 'image/png',
      });
      return fullPath;
    };

    await use(takeSnap);
  },

  autoEvidence: [
    async ({ snap }, use) => {
      await use();
      const finalStatus = test.info().status ?? 'done';
      await snap(`final_${finalStatus}`);
    },
    { auto: true },
  ],
});

export { expect } from '@playwright/test';
export const { Given, When, Then } = createBdd(test);