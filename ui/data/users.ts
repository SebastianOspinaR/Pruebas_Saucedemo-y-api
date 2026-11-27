export const CREDENTIALS = {
  username: process.env.SAUCE_USER ?? 'standard_user',
  password: process.env.SAUCE_PASSWORD ?? 'secret_sauce',
};

export const CHECKOUT_INFO = {
  firstName: 'Ana',
  lastName: 'Pérez',
  postalCode: '110111',
};

/** Impuesto esperado de SauceDemo (regla de negocio observada: 8%). */
export const TAX_RATE = 0.08;
