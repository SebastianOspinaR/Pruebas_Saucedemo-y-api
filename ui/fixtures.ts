import { test as base, createBdd } from 'playwright-bdd';
import { LoginPage } from './pages/LoginPage';
import { InventoryPage } from './pages/InventoryPage';
import { CartPage } from './pages/CartPage';
import { CheckoutPage } from './pages/CheckoutPage';
import { Product } from './utils/products';

/** Estado compartido entre los pasos de UN escenario (equivale al "World" de Cucumber). */
export interface ScenarioContext {
  cheapest?: Product;
  priciest?: Product;
  selected: Product[];
  removed?: Product;
  summary?: { subtotal: number; tax: number; total: number };
}

type Fixtures = {
  loginPage: LoginPage;
  inventoryPage: InventoryPage;
  cartPage: CartPage;
  checkoutPage: CheckoutPage;
  ctx: ScenarioContext;
};

export const test = base.extend<Fixtures>({
  loginPage: async ({ page }, use) => use(new LoginPage(page)),
  inventoryPage: async ({ page }, use) => use(new InventoryPage(page)),
  cartPage: async ({ page }, use) => use(new CartPage(page)),
  checkoutPage: async ({ page }, use) => use(new CheckoutPage(page)),
  // Un contexto nuevo por escenario => escenarios independientes
  ctx: async ({}, use) => use({ selected: [] }),
});

export { expect } from '@playwright/test';
export const { Given, When, Then } = createBdd(test);
