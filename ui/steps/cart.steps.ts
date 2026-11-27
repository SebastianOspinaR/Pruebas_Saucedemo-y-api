import { When, Then, expect } from '../fixtures';
import { pickDistinctPriced, pickMostExpensive } from '../utils/products';

When('agrega al carrito {int} productos diferentes', async ({ inventoryPage, ctx }, count: number) => {
  const catalog = await inventoryPage.getProducts();
  ctx.selected = pickDistinctPriced(catalog, count); // dinámico y con precios distintos
  for (const product of ctx.selected) await inventoryPage.addToCart(product);
});

When('elimina del carrito el producto de mayor precio', async ({ cartPage, ctx }) => {
  await cartPage.expectItemCount(ctx.selected.length);
  const target = pickMostExpensive(await cartPage.getProducts()); // se determina por precio en el carrito
  expect(target.name, 'el carrito coincide con lo seleccionado').toBe(pickMostExpensive(ctx.selected).name);
  ctx.removed = target;
  await cartPage.remove(target);
});

Then('el producto eliminado ya no está en el carrito', async ({ cartPage, ctx }) => {
  await cartPage.expectItemCount(ctx.selected.length - 1);
  const remaining = (await cartPage.getProducts()).map((p) => p.name);
  expect(remaining).not.toContain(ctx.removed!.name);
});

When('intenta continuar al checkout sin completar los datos', async ({ cartPage, checkoutPage }) => {
  await cartPage.checkout();
  await checkoutPage.continue();
});

When(
  'ingresa al checkout con nombre {string}, apellido {string} y código postal {string}',
  async ({ cartPage, checkoutPage }, firstName: string, lastName: string, postalCode: string) => {
    await cartPage.checkout();
    await checkoutPage.fill({ firstName, lastName, postalCode });
    await checkoutPage.continue();
  },
);

Then('se muestra el error de checkout {string}', async ({ checkoutPage }, message: string) => {
  await expect(checkoutPage.error).toBeVisible();
  await expect(checkoutPage.error).toHaveText(message);
});
