/**
 * Warm-up: Restful Booker corre en Heroku y puede estar "dormido".
 * Se despierta con peticiones simples (con reintentos) antes de medir/validar tiempos.
 */
export default async function globalSetup(): Promise<void> {
  const base = process.env.API_BASE_URL ?? 'https://restful-booker.herokuapp.com';
  for (let attempt = 1; attempt <= 5; attempt++) {
    try {
      const res = await fetch(`${base}/booking`, { headers: { Accept: 'application/json' } });
      if (res.ok) return;
      console.warn(`[warm-up] intento ${attempt}: status ${res.status}`);
    } catch (e) {
      console.warn(`[warm-up] intento ${attempt} falló: ${(e as Error).message}`);
    }
    await new Promise((r) => setTimeout(r, 2000));
  }
  console.warn('[warm-up] no se pudo confirmar el servicio; las pruebas continúan igualmente.');
}
