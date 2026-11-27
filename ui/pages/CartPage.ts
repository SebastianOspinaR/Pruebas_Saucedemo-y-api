import { Page, Locator, expect } from '@playwright/test';
import { parseMoneyToCents } from '../utils/money';
import { Product } from '../utils/products';

export class CartPage {
  readonly items: Locator;
  readonly checkoutButton: Locator;

  constructor(private readonly page: Page) {
    this.items = page.locator('[data-test="inventory-item"]');
    this.checkoutButton = page.locator('[data-test="checkout"]');
  }

  async getProducts(): Promise<Product[]> {
    const names = await this.items.locator('[data-test="inventory-item-name"]').allTextContents();
    const prices = await this.items.locator('[data-test="inventory-item-price"]').allTextContents();
    return names.map((name, index) => ({ index, name, priceCents: parseMoneyToCents(prices[index]) }));
  }

  async remove(product: Product): Promise<void> {
    await this.items.nth(product.index).locator('button[data-test^="remove"]').click();
  }

  async expectItemCount(count: number): Promise<void> {
    await expect(this.items).toHaveCount(count);
  }

  async checkout(): Promise<void> {
    await this.checkoutButton.click();
    await expect(this.page).toHaveURL(/checkout-step-one\.html/);
  }
}
