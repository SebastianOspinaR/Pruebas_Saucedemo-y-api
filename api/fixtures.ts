import { test as base, createBdd } from 'playwright-bdd';
import { expect } from '@playwright/test';
import { APIResponse } from '@playwright/test';
import { BookingClient } from './clients/bookingClient';
import { BookingPayload } from './data/bookingData';

/** Estado compartido entre los pasos de UN escenario (equivale al "World" de Cucumber). */
export interface ApiContext {
  bookingId?: number;
  /** Datos que la API debería devolver en este momento (se actualiza tras un PUT). */
  expected?: BookingPayload;
  last?: { response: APIResponse; elapsedMs: number };
  deleted: boolean;
}

type Fixtures = { client: BookingClient; ctx: ApiContext };
type WorkerFixtures = { token: string };

export const test = base.extend<Fixtures, WorkerFixtures>({
  token: [
    async ({ playwright }, use) => {
      const requestContext = await playwright.request.newContext({
        baseURL: process.env.API_BASE_URL ?? 'https://restful-booker.herokuapp.com',
      });
      const { response } = await new BookingClient(requestContext).createToken();
      expect(response.status(), 'POST /auth debe responder 200').toBe(200);
      const body = await response.json();
      expect(body.token, 'POST /auth debe devolver token').toBeTruthy();
      await use(body.token as string);
      await requestContext.dispose();
    },
    { scope: 'worker' },
  ],

  client: async ({ request }, use) => use(new BookingClient(request)),

  // Contexto del escenario + TEARDOWN: si el escenario dejó una reserva viva, se elimina (pase o falle).
  ctx: async ({ client, token }, use) => {
    const ctx: ApiContext = { deleted: false };
    await use(ctx);
    if (ctx.bookingId && !ctx.deleted) {
      const del = await client.delete(ctx.bookingId, token);
      expect([201, 404, 405]).toContain(del.response.status());
    }
  },
});

export { expect };
export const { Given, When, Then } = createBdd(test);
