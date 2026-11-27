import { Given, When, Then, expect } from '../fixtures';

Given('que el usuario está en la página de login', async ({ loginPage }) => {
  await loginPage.goto();
});

When(
  'intenta iniciar sesión con el usuario {string} y la contraseña {string}',
  async ({ loginPage }, user: string, password: string) => {
    await loginPage.login(user, password);
  },
);

Then('se muestra el error de login que contiene {string}', async ({ loginPage }, text: string) => {
  await expect(loginPage.error).toContainText(text);
});
