# Instructions

- Following Playwright test failed.
- Explain why, be concise, respect Playwright best practices.
- Provide a snippet of code with the fix, if possible.

# Test info

- Name: .features-gen\api\api\features\reserva-validaciones.feature.spec.js >> Validaciones y escenarios negativos de reservas >> Crear una reserva con campos obligatorios faltantes debería responder 400
- Location: .features-gen\api\api\features\reserva-validaciones.feature.spec.js:38:3

# Error details

```
Error: expect(received).toBe(expected) // Object.is equality

Expected: 400
Received: 500
```

# Test source

```ts
  1   | import { test } from '@playwright/test';
  2   | import { Given, When, Then, expect } from '../fixtures';
  3   | import { buildBooking } from '../data/bookingData';
  4   | 
  5   | const MAX_RESPONSE_MS = Number(process.env.RESPONSE_TIME_MS ?? 3000);
  6   | const DATE_RE = /^\d{4}-\d{2}-\d{2}$/;
  7   | 
  8   | // ---------- Precondiciones ----------
  9   | Given('que existe una reserva', async ({ client, ctx }) => {
  10  |   const payload = buildBooking();
  11  |   const { response } = await client.create(payload);
  12  |   expect(response.status(), 'Precondición: crear reserva').toBe(200);
  13  |   ctx.bookingId = (await response.json()).bookingid;
  14  |   ctx.expected = payload;
  15  | });
  16  | 
  17  | // Documenta un defecto conocido sin romper el pipeline: se espera que el escenario falle (test.fail)
  18  | Given('que se conoce el defecto D-01 donde la API responde 500 en lugar de 400', async () => {
  19  |   // La condición de expected-failure se activa solo si el servicio realmente devuelve 500.
  20  |   // Si el defecto ya fue corregido, la prueba pasa normalmente con 400.
  21  | });
  22  | 
  23  | // ---------- Acciones ----------
  24  | When('crea una reserva con datos válidos', async ({ client, ctx }) => {
  25  |   const payload = buildBooking();
  26  |   ctx.last = await client.create(payload);
  27  |   ctx.expected = payload;
  28  |   if (ctx.last.response.status() === 200) {
  29  |     ctx.bookingId = (await ctx.last.response.json()).bookingid; // variable dinámica para los pasos siguientes
  30  |   }
  31  | });
  32  | 
  33  | When('crea una reserva que solo contiene el nombre {string}', async ({ client, ctx }, name: string) => {
  34  |   ctx.last = await client.create({ firstname: name });
  35  | });
  36  | 
  37  | When('consulta la reserva por su bookingid', async ({ client, ctx }) => {
  38  |   ctx.last = await client.get(ctx.bookingId!);
  39  | });
  40  | 
  41  | When('consulta la reserva con id {int}', async ({ client, ctx }, id: number) => {
  42  |   ctx.last = await client.get(id);
  43  | });
  44  | 
  45  | When('consulta el listado de reservas', async ({ client, ctx }) => {
  46  |   ctx.last = await client.list();
  47  | });
  48  | 
  49  | When('actualiza el nombre y el precio de la reserva', async ({ client, token, ctx }) => {
  50  |   const updated = {
  51  |     ...ctx.expected!,
  52  |     firstname: `${ctx.expected!.firstname}-UPD`,
  53  |     totalprice: ctx.expected!.totalprice + 100,
  54  |   };
  55  |   ctx.last = await client.update(ctx.bookingId!, updated, token);
  56  |   ctx.expected = updated;
  57  | });
  58  | 
  59  | When('elimina la reserva', async ({ client, token, ctx }) => {
  60  |   ctx.last = await client.delete(ctx.bookingId!, token);
  61  |   // Solo se marca como eliminada si el endpoint confirma la operación.
  62  |   // Si falla, el teardown del fixture vuelve a intentar limpiar el dato.
  63  |   ctx.deleted = [200, 201, 204].includes(ctx.last.response.status());
  64  | });
  65  | 
  66  | When('intenta actualizar la reserva sin token', async ({ client, ctx }) => {
  67  |   ctx.last = await client.update(ctx.bookingId!, buildBooking());
  68  | });
  69  | 
  70  | When('intenta eliminar la reserva sin token', async ({ client, ctx }) => {
  71  |   ctx.last = await client.delete(ctx.bookingId!);
  72  | });
  73  | 
  74  | When(
  75  |   'solicita un token con el usuario {string} y la contraseña {string}',
  76  |   async ({ client, ctx }, user: string, password: string) => {
  77  |     ctx.last = await client.createToken(user, password);
  78  |   },
  79  | );
  80  | 
  81  | // ---------- Validaciones ----------
  82  | Then('la respuesta tiene status {int}', async ({ ctx }, status: number) => {
  83  |   const actual = ctx.last!.response.status();
  84  |   if (status === 400 && actual === 500) {
  85  |     test.fail(true, 'D-01: Restful Booker devuelve 500 ante un payload incompleto; se esperaba 400.');
  86  |   }
> 87  |   expect(actual).toBe(status);
      |                  ^ Error: expect(received).toBe(expected) // Object.is equality
  88  | });
  89  | 
  90  | Then('el tiempo de respuesta es aceptable', async ({ ctx }) => {
  91  |   expect(ctx.last!.elapsedMs, `tiempo de respuesta (máx ${MAX_RESPONSE_MS} ms)`).toBeLessThan(MAX_RESPONSE_MS);
  92  | });
  93  | 
  94  | Then('la respuesta contiene un bookingid y la estructura de una reserva', async ({ ctx }) => {
  95  |   expect(ctx.last!.response.headers()['content-type']).toContain('application/json');
  96  |   const body = await ctx.last!.response.json();
  97  |   expect(body.bookingid, 'bookingid numérico generado').toEqual(expect.any(Number));
  98  |   expect(body.booking).toMatchObject({
  99  |     firstname: expect.any(String),
  100 |     lastname: expect.any(String),
  101 |     totalprice: expect.any(Number),
  102 |     depositpaid: expect.any(Boolean),
  103 |     bookingdates: { checkin: expect.stringMatching(DATE_RE), checkout: expect.stringMatching(DATE_RE) },
  104 |   });
  105 | });
  106 | 
  107 | // Sirve para POST ({bookingid, booking}), GET y PUT (la reserva directa): datos enviados vs recibidos
  108 | Then('los datos de la reserva coinciden con lo esperado', async ({ ctx }) => {
  109 |   const body = await ctx.last!.response.json();
  110 |   expect(body.booking ?? body).toMatchObject(ctx.expected!);
  111 | });
  112 | 
  113 | Then('el listado incluye la reserva creada', async ({ ctx }) => {
  114 |   const list: { bookingid: number }[] = await ctx.last!.response.json();
  115 |   expect(Array.isArray(list)).toBe(true);
  116 |   expect(list.every((i) => typeof i.bookingid === 'number')).toBe(true);
  117 |   expect(list.some((i) => i.bookingid === ctx.bookingId), 'la reserva creada aparece en el listado').toBe(true);
  118 | });
  119 | 
  120 | Then('no se entrega token y el motivo es {string}', async ({ ctx }, reason: string) => {
  121 |   const body = await ctx.last!.response.json();
  122 |   expect(body.token).toBeUndefined();
  123 |   expect(body.reason).toBe(reason);
  124 | });
  125 | 
```