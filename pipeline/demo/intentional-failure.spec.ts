import { test, expect } from '@playwright/test';

/**
 * Prueba usada SOLO para demostrar una ejecución fallida del pipeline.
 * Se activa con FORCE_FAILURE=true (ver workflow_dispatch -> force_failure).
 * En cualquier otro caso se omite y no afecta el resultado.
 */
test('demo: fallo intencional para evidenciar pipeline en rojo', async () => {
  test.skip(process.env.FORCE_FAILURE !== 'true', 'Solo se ejecuta con FORCE_FAILURE=true');
  expect(1 + 1, 'Fallo intencional para evidencia de pipeline').toBe(3);
});
