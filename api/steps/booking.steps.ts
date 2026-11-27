import { test } from '@playwright/test';
import { Given, When, Then, expect } from '../fixtures';
import { buildBooking } from '../data/bookingData';

const MAX_RESPONSE_MS = Number(process.env.RESPONSE_TIME_MS ?? 3000);
const DATE_RE = /^\d{4}-\d{2}-\d{2}$/;

// ---------- Precondiciones ----------
Given('que existe una reserva', async ({ client, ctx }) => {
  const payload = buildBooking();
  const { response } = await client.create(payload);
  expect(response.status(), 'Precondición: crear reserva').toBe(200);
  ctx.bookingId = (await response.json()).bookingid;
  ctx.expected = payload;
});

// Documenta un defecto conocido sin romper el pipeline: se espera que el escenario falle (test.fail)
Given('que se conoce el defecto D-01 donde la API responde 500 en lugar de 400', async () => {
  // La condición de expected-failure se activa solo si el servicio realmente devuelve 500.
  // Si el defecto ya fue corregido, la prueba pasa normalmente con 400.
});

// ---------- Acciones ----------
When('crea una reserva con datos válidos', async ({ client, ctx }) => {
  const payload = buildBooking();
  ctx.last = await client.create(payload);
  ctx.expected = payload;
  if (ctx.last.response.status() === 200) {
    ctx.bookingId = (await ctx.last.response.json()).bookingid; // variable dinámica para los pasos siguientes
  }
});

When('crea una reserva que solo contiene el nombre {string}', async ({ client, ctx }, name: string) => {
  ctx.last = await client.create({ firstname: name });
});

When('consulta la reserva por su bookingid', async ({ client, ctx }) => {
  ctx.last = await client.get(ctx.bookingId!);
});

When('consulta la reserva con id {int}', async ({ client, ctx }, id: number) => {
  ctx.last = await client.get(id);
});

When('consulta el listado de reservas', async ({ client, ctx }) => {
  ctx.last = await client.list();
});

When('actualiza el nombre y el precio de la reserva', async ({ client, token, ctx }) => {
  const updated = {
    ...ctx.expected!,
    firstname: `${ctx.expected!.firstname}-UPD`,
    totalprice: ctx.expected!.totalprice + 100,
  };
  ctx.last = await client.update(ctx.bookingId!, updated, token);
  ctx.expected = updated;
});

When('elimina la reserva', async ({ client, token, ctx }) => {
  ctx.last = await client.delete(ctx.bookingId!, token);
  // Solo se marca como eliminada si el endpoint confirma la operación.
  // Si falla, el teardown del fixture vuelve a intentar limpiar el dato.
  ctx.deleted = [200, 201, 204].includes(ctx.last.response.status());
});

When('intenta actualizar la reserva sin token', async ({ client, ctx }) => {
  ctx.last = await client.update(ctx.bookingId!, buildBooking());
});

When('intenta eliminar la reserva sin token', async ({ client, ctx }) => {
  ctx.last = await client.delete(ctx.bookingId!);
});

When(
  'solicita un token con el usuario {string} y la contraseña {string}',
  async ({ client, ctx }, user: string, password: string) => {
    ctx.last = await client.createToken(user, password);
  },
);

// ---------- Validaciones ----------
Then('la respuesta tiene status {int}', async ({ ctx }, status: number) => {
  const actual = ctx.last!.response.status();
  if (status === 400 && actual === 500) {
    test.fail(true, 'D-01: Restful Booker devuelve 500 ante un payload incompleto; se esperaba 400.');
  }
  expect(actual).toBe(status);
});

Then('el tiempo de respuesta es aceptable', async ({ ctx }) => {
  expect(ctx.last!.elapsedMs, `tiempo de respuesta (máx ${MAX_RESPONSE_MS} ms)`).toBeLessThan(MAX_RESPONSE_MS);
});

Then('la respuesta contiene un bookingid y la estructura de una reserva', async ({ ctx }) => {
  expect(ctx.last!.response.headers()['content-type']).toContain('application/json');
  const body = await ctx.last!.response.json();
  expect(body.bookingid, 'bookingid numérico generado').toEqual(expect.any(Number));
  expect(body.booking).toMatchObject({
    firstname: expect.any(String),
    lastname: expect.any(String),
    totalprice: expect.any(Number),
    depositpaid: expect.any(Boolean),
    bookingdates: { checkin: expect.stringMatching(DATE_RE), checkout: expect.stringMatching(DATE_RE) },
  });
});

// Sirve para POST ({bookingid, booking}), GET y PUT (la reserva directa): datos enviados vs recibidos
Then('los datos de la reserva coinciden con lo esperado', async ({ ctx }) => {
  const body = await ctx.last!.response.json();
  expect(body.booking ?? body).toMatchObject(ctx.expected!);
});

Then('el listado incluye la reserva creada', async ({ ctx }) => {
  const list: { bookingid: number }[] = await ctx.last!.response.json();
  expect(Array.isArray(list)).toBe(true);
  expect(list.every((i) => typeof i.bookingid === 'number')).toBe(true);
  expect(list.some((i) => i.bookingid === ctx.bookingId), 'la reserva creada aparece en el listado').toBe(true);
});

Then('no se entrega token y el motivo es {string}', async ({ ctx }, reason: string) => {
  const body = await ctx.last!.response.json();
  expect(body.token).toBeUndefined();
  expect(body.reason).toBe(reason);
});
