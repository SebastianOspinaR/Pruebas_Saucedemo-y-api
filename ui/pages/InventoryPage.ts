import { Page, Locator, expect } from '@playwright/test';
import { parseMoneyToCents } from '../utils/money';
import { Product } from '../utils/products';

export type SortOption = 'az' | 'za' | 'lohi' | 'hilo';

export class InventoryPage {
  readonly items: Locator;
  readonly sortSelect: Locator;
  readonly cartBadge: Locator;
  readonly cartLink: Locator;

  constructor(private readonly page: Page) {
    this.items = page.locator('[data-test="inventory-item"]');
    this.sortSelect = page.locator('[data-test="product-sort-container"]');
    this.cartBadge = page.locator('[data-test="shopping-cart-badge"]');
    this.cartLink = page.locator('[data-test="shopping-cart-link"]');
  }

  async expectLoaded(): Promise<void> {
    await expect(this.page).toHaveURL(/inventory\.html/);
    await expect(this.items.first()).toBeVisible();
  }

  async sortBy(option: SortOption): Promise<void> {
    await this.sortSelect.selectOption(option);
    await expect(this.sortSelect).toHaveValue(option);
  }

  /** Lee el catálogo tal como está renderizado (orden actual del DOM). */
  async getProducts(): Promise<Product[]> {
    await expect(this.items.first()).toBeVisible();
    const names = await this.items.locator('[data-test="inventory-item-name"]').allTextContents();
    const prices = await this.items.locator('[data-test="inventory-item-price"]').allTextContents();
    return names.map((name, index) => ({ index, name, priceCents: parseMoneyToCents(prices[index]) }));
  }

  async addToCart(product: Product): Promise<void> {
    await this.items.nth(product.index).locator('button[data-test^="add-to-cart"]').click();
    await expect(this.items.nth(product.index).locator('button[data-test^="remove"]')).toBeVisible();
  }

  async expectCartCount(expected: number): Promise<void> {
    if (expected === 0) await expect(this.cartBadge).toHaveCount(0);
    else await expect(this.cartBadge).toHaveText(String(expected));
  }

  async openCart(): Promise<void> {
    await this.cartLink.click();
    await expect(this.page).toHaveURL(/cart\.html/);
  }
}
