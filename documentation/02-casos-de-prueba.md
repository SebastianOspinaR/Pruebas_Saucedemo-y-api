# 2. Escenarios y casos de prueba

Leyenda — **Tipo:** P=Positivo, N=Negativo · **Auto:** ✅ automatizado, ⏳ candidato futuro, ✋ manual · **Prio:** P1 alta … P3 baja

> Los casos automatizados están escritos como escenarios Gherkin en `ui/features/*.feature` y `api/features/*.feature` (documentación viva).

## 2.1 UI — SauceDemo
| ID | Caso | Tipo | Categoría | Datos | Resultado esperado | Prio | Auto |
|---|---|---|---|---|---|---|---|
| UI-01 | Compra completa: ordenar low→high, agregar menor y mayor precio, checkout | P | Funcional / Negocio | standard_user, datos de envío válidos | Subtotal = suma de precios; Subtotal + Tax = Total; mensaje "Thank you for your order!" | P1 | ✅ |
| UI-02 | Orden por precio ascendente | P | Funcional | — | Precios del catálogo no decrecen | P1 | ✅ (en UI-01) |
| UI-03 | Impuesto = 8% del subtotal (±1 centavo) | P | Negocio | — | Regla cumplida | P1 | ✅ (en UI-01) |
| UI-04 | Agregar 3 productos y eliminar el más caro | P | Funcional | 3 productos de precio distinto | Contador 3 → 2; el eliminado no está en el carrito | P2 | ✅ |
| UI-05 | Checkout sin datos | N | Funcional | campos vacíos | "Error: First Name is required" | P2 | ✅ |
| UI-06 | Checkout sin Last Name / sin Postal Code | N | Funcional | datos parciales | Mensaje de error por campo | P2 | ✅ |
| UI-07 | Login con contraseña inválida | N | Funcional | standard_user / incorrecta | Mensaje "do not match" | P3 | ✅ |
| UI-08 | Login con usuario bloqueado | N | Funcional | locked_out_user | Mensaje "locked out" | P3 | ✅ |
| UI-09 | Carrito vacío → checkout | N | Funcional | — | Comportamiento esperado definido por negocio (SauceDemo lo permite → hallazgo potencial) | P3 | ⏳ |
| UI-10 | Persistencia del carrito tras logout/login | P | Funcional | — | Carrito conservado | P3 | ⏳ |
| UI-11 | Usuarios con fallos (problem_user, performance_glitch_user) | N | Exploratoria | — | Detectar anomalías visuales/funcionales | P3 | ✋ |

## 2.2 API — Restful Booker
| ID | Caso | Tipo | Resultado esperado | Prio | Auto |
|---|---|---|---|---|---|
| API-01 | Ciclo CRUD completo (POST→GET→PUT→GET→DELETE→GET) | P | 200/200/200/200/201/404; datos enviados = recibidos; tiempo < umbral | P1 | ✅ |
| API-02 | Estructura/campos obligatorios en respuestas | P | Tipos y formato de fecha correctos | P1 | ✅ (en API-01) |
| API-03 | Listado `GET /booking` incluye reserva creada | P | 200, arreglo de `bookingid` | P2 | ✅ |
| API-04 | GET de id inexistente | N | 404 | P2 | ✅ |
| API-05 | PUT sin token | N | 403 | P2 | ✅ |
| API-06 | DELETE sin token | N | 403; reserva se conserva | P2 | ✅ |
| API-07 | Auth con credenciales inválidas | N | Sin token, "Bad credentials" | P2 | ✅ |
| API-08 | POST con campos obligatorios faltantes | N | 400 (actual: 500 → D-01) | P2 | ✅ (`test.fail`) |
| API-09 | Valores inválidos (totalprice negativo, fechas checkout < checkin) | N | Rechazo 400 (probable aceptación → hallazgo) | P3 | ⏳ |
| API-10 | PATCH parcial; filtros `?firstname=` | P | Actualiza/filtra correctamente | P3 | ⏳ |

## 2.3 Datos de prueba
- UI: `standard_user / secret_sauce` (variables `SAUCE_USER`, `SAUCE_PASSWORD`); datos de envío fijos en `ui/data/users.ts`.
- API: reservas generadas con sufijo aleatorio (`buildBooking()`); credenciales `admin / password123` (variables `RB_USER`, `RB_PASSWORD`).
- Productos UI: **no** fijos; se leen del catálogo y se eligen por precio.

## 2.4 Casos priorizados para automatización y justificación
Se automatizaron UI-01…UI-08 y API-01…API-08 porque: (1) cubren los flujos de mayor valor de negocio (compra y gestión de reservas); (2) son deterministas y repetibles; (3) son rápidos y estables para ejecutar en cada push/PR; (4) los negativos protegen validaciones y permisos con bajo costo. Quedaron fuera (⏳/✋) los casos exploratorios o de baja prioridad/valor marginal, o que requieren definición de negocio (UI-09, API-09).
