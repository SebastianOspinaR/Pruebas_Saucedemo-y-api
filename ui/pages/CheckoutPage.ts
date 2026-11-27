import { Page, Locator, expect } from '@playwright/test';
import { parseMoneyToCents } from '../utils/money';

export interface CheckoutInfo {
  firstName: string;
  lastName: string;
  postalCode: string;
}

export class CheckoutPage {
  readonly firstName: Locator;
  readonly lastName: Locator;
  readonly postalCode: Locator;
  readonly continueButton: Locator;
  readonly error: Locator;
  readonly subtotalLabel: Locator;
  readonly taxLabel: Locator;
  readonly totalLabel: Locator;
  readonly finishButton: Locator;
  readonly completeHeader: Locator;
  readonly completeText: Locator;

  constructor(private readonly page: Page) {
    this.firstName = page.locator('[data-test="firstName"]');
    this.lastName = page.locator('[data-test="lastName"]');
    this.postalCode = page.locator('[data-test="postalCode"]');
    this.continueButton = page.locator('[data-test="continue"]');
    this.error = page.locator('[data-test="error"]');
    this.subtotalLabel = page.locator('[data-test="subtotal-label"]');
    this.taxLabel = page.locator('[data-test="tax-label"]');
    this.totalLabel = page.locator('[data-test="total-label"]');
    this.finishButton = page.locator('[data-test="finish"]');
    this.completeHeader = page.locator('[data-test="complete-header"]');
    this.completeText = page.locator('[data-test="complete-text"]');
  }

  /** Llena solo los campos recibidos (permite probar datos faltantes). */
  async fill(info: Partial<CheckoutInfo>): Promise<void> {
    if (info.firstName) await this.firstName.fill(info.firstName);
    if (info.lastName) await this.lastName.fill(info.lastName);
    if (info.postalCode) await this.postalCode.fill(info.postalCode);
  }

  async continue(): Promise<void> {
    await this.continueButton.click();
  }

  async getSummary(): Promise<{ subtotal: number; tax: number; total: number }> {
    await expect(this.page).toHaveURL(/checkout-step-two\.html/);
    return {
      subtotal: parseMoneyToCents(await this.subtotalLabel.innerText()),
      tax: parseMoneyToCents(await this.taxLabel.innerText()),
      total: parseMoneyToCents(await this.totalLabel.innerText()),
    };
  }

  async finish(): Promise<void> {
    await this.finishButton.click();
  }
}
