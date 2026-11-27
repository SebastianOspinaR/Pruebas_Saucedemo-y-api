import { Given, When, Then, expect } from '../fixtures';
import { CREDENTIALS } from '../data/users';
import { isSortedAscending, pickCheapest, pickMostExpensive } from '../utils/products';
import { SortOption } from '../pages/InventoryPage';

const SORT_OPTIONS: Record<string, SortOption> = {
  'Name (A to Z)': 'az',
  'Name (Z to A)': 'za',
  'Price (low to high)': 'lohi',
  'Price (high to low)': 'hilo',
};

Given('que el usuario inicia sesión con {string}', async ({ loginPage, inventoryPage }, user: string) => {
  await loginPage.goto();
  const password = user === CREDENTIALS.username ? CREDENTIALS.password : 'secret_sauce';
  await loginPage.login(user, password);
  await inventoryPage.expectLoaded();
});

When('ordena el catálogo por {string}', async ({ inventoryPage }, option: string) => {
  const value = SORT_OPTIONS[option];
  if (!value) throw new Error(`Opción de orden no soportada: ${option}`);
  await inventoryPage.sortBy(value);
});

// Selección dinámica: se calcula por precio sobre lo que muestra la UI (sin nombres ni posiciones fijas)
When('agrega al carrito el producto de menor precio', async ({ inventoryPage, ctx }) => {
  ctx.cheapest = pickCheapest(await inventoryPage.getProducts());
  await inventoryPage.addToCart(ctx.cheapest);
});

When('agrega al carrito el producto de mayor precio', async ({ inventoryPage, ctx }) => {
  ctx.priciest = pickMostExpensive(await inventoryPage.getProducts());
  await inventoryPage.addToCart(ctx.priciest);
});

Then('el contador del carrito es {int}', async ({ inventoryPage }, expected: number) => {
  await inventoryPage.expectCartCount(expected);
});

When('abre el carrito', async ({ inventoryPage }) => {
  await inventoryPage.openCart();
});

Then('el catálogo queda ordenado por precio de menor a mayor', async ({ inventoryPage }) => {
  const prices = (await inventoryPage.getProducts()).map((p) => p.priceCents);
  expect(isSortedAscending(prices), 'El catálogo debe quedar ordenado ascendente por precio').toBe(true);
});
