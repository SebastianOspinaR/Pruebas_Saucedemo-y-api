import { When, Then, expect } from '../fixtures';
import { CHECKOUT_INFO, TAX_RATE } from '../data/users';

Then('el carrito contiene exactamente los productos seleccionados', async ({ cartPage, ctx }) => {
  const expected = [ctx.cheapest!.name, ctx.priciest!.name].sort();
  const actual = (await cartPage.getProducts()).map((p) => p.name).sort();
  expect(actual).toEqual(expected);
});

When('completa el checkout con datos válidos', async ({ cartPage, checkoutPage, ctx }) => {
  await cartPage.checkout();
  await checkoutPage.fill(CHECKOUT_INFO);
  await checkoutPage.continue();
  ctx.summary = await checkoutPage.getSummary();
});

Then('el subtotal es la suma de los precios de los productos seleccionados', async ({ ctx }) => {
  expect(ctx.summary!.subtotal).toBe(ctx.cheapest!.priceCents + ctx.priciest!.priceCents);
});

// La fórmula pedida, implementada en código
Then('Subtotal más Impuesto es igual al Total', async ({ ctx }) => {
  const { subtotal, tax, total } = ctx.summary!;
  expect(subtotal + tax, 'Subtotal + Impuesto debe ser igual al Total').toBe(total);
});

Then('el impuesto corresponde al 8 por ciento del subtotal', async ({ ctx }) => {
  const { subtotal, tax } = ctx.summary!;
  // tolerancia de 1 centavo por redondeo
  expect(Math.abs(tax - Math.round(subtotal * TAX_RATE))).toBeLessThanOrEqual(1);
});

When('finaliza la compra', async ({ checkoutPage }) => {
  await checkoutPage.finish();
});

Then('se muestra la confirmación {string}', async ({ checkoutPage }, message: string) => {
  await expect(checkoutPage.completeHeader).toHaveText(message);
  await expect(checkoutPage.completeText).toContainText('Your order has been dispatched');
});
