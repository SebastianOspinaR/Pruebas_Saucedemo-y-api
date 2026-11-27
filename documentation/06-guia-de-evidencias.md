# 6. Guía de captura de evidencias

Las evidencias solo se consideran reales cuando se generan durante una ejecución. Los nombres siguientes son una convención sugerida, no capturas ya obtenidas.

## UI — SauceDemo
| Caso | Momento de captura | Nombre sugerido |
|---|---|---|
| UI-01 | Catálogo ordenado y productos mínimo/máximo agregados | `UI-01_catalogo_productos.png` |
| UI-01 | Checkout overview con subtotal, tax y total | `UI-01_checkout_totales.png` |
| UI-01 | Pantalla de confirmación de compra | `UI-01_compra_confirmada.png` |
| UI-04 | Carrito con tres productos | `UI-04_carrito_3.png` |
| UI-04 | Carrito después de retirar el producto más costoso | `UI-04_carrito_2.png` |
| UI-05/06 | Mensaje de validación del campo obligatorio | `UI-05_checkout_error.png` |

## API — Restful Booker
Guardar el reporte de Playwright y registrar `bookingid`, método, endpoint, status code, duración y resultado de las aserciones. No guardar tokens ni credenciales en capturas o logs.

## Performance
Guardar `reports/performance/summary.json` y el reporte HTML exportado por k6. Analizar promedio, P90, P95, throughput, errores y umbrales. El job de performance es informativo en CI porque el servicio es público y compartido.

## Pipeline
Guardar URL de cada ejecución y captura del resumen de GitHub Actions: ejecución exitosa con `force_failure` desactivado y ejecución fallida controlada con `force_failure` activado.

## Reglas
- No marcar una evidencia como capturada hasta que exista el archivo o URL.
- Relacionar cada archivo con el ID del caso de prueba en el Excel.
- Enmascarar credenciales, cookies y tokens.
