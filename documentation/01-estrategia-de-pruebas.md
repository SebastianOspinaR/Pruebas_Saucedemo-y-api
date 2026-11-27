# 1. Estrategia de pruebas

## Alcance
| Dentro del alcance | Fuera del alcance |
|---|---|
| SauceDemo (UI): login, catálogo, orden por precio, carrito, checkout, confirmación | Otros usuarios de SauceDemo (`problem_user`, `performance_glitch_user`, etc.) salvo `locked_out_user` |
| Restful Booker (API): ciclo de vida CRUD de reservas, autenticación, validaciones negativas | PATCH, filtros avanzados de `GET /booking`, pruebas de seguridad profundas |
| Performance de `GET /booking` (10 VUs) | Pruebas de estrés/picos/resistencia, otros endpoints |
| Pipeline CI/CD con reportes | Despliegues (CD) a ambientes |

## Objetivo
Validar que los flujos críticos de negocio (compra en UI y gestión de reservas en API) funcionan de forma correcta, estable y repetible, y medir si `GET /booking` soporta una carga moderada definida, con ejecución automática en CI.

## Tipos de prueba
Funcional (UI/API) · Negativas · Reglas de negocio (cálculo de impuesto/total) · Contrato/estructura de API · Regresión (suite etiquetada) · Smoke (`@smoke`) · Carga (k6).

## Riesgos identificados (matriz)
| ID | Riesgo | Prob. | Impacto | Mitigación |
|---|---|---|---|---|
| R1 | Dependencia de servicios públicos de terceros (Heroku, SauceDemo): latencia, caídas, datos compartidos | Alta | Alto | Warm-up, reintento en CI (1), umbrales de tiempo configurables, datos únicos por ejecución |
| R2 | Flakiness UI por sincronización | Media | Alto | Esperas explícitas/auto-wait de Playwright, **sin sleeps**, locators `data-test` |
| R3 | Errores de cálculo monetario (punto flotante) | Media | Alto | Montos en centavos (enteros) |
| R4 | Datos huérfanos / contaminación entre pruebas en API | Media | Medio | Fixture con teardown idempotente, `finally` de seguridad, datos aleatorios |
| R5 | Comportamientos no estándar de la API (201 en DELETE, 500 en payload inválido) | Alta | Medio | Documentados como defectos; test con `test.fail()` para no romper el pipeline |
| R6 | Resultados de performance no representativos (servicio compartido, runner de CI) | Alta | Medio | Warm-up, umbrales explícitos, análisis cualitativo, job informativo |

## Priorización
1. **P1 (smoke + regresión crítica):** Flujo 1 (compra completa + fórmula), ciclo de vida API.
2. **P2:** Flujo 2 (carrito/eliminación), validaciones de checkout por campo, auth/permisos API.
3. **P3:** Login negativo, 404, contrato de listado, carga.

## Herramientas seleccionadas y justificación
- **Playwright + TypeScript + Gherkin (playwright-bdd) (UI y API):** escenarios BDD en español legibles por negocio sobre Page Objects;  auto-wait y aserciones web-first (cumple "sin `Thread.sleep`"), un solo runner/reporte/pipeline para UI y API en un repo, trazas/video/screenshots en fallos, ejecución paralela y aislamiento por contexto de navegador.
- **k6 (performance):** perfil de carga declarativo (ramp-up + sostenido), umbrales como código (pass/fail), P90/P95/throughput nativos, reporte HTML, ligero para CI.
- **GitHub Actions:** triggers `push`/`pull_request`, artefactos y resumen del job integrados con el repositorio.

## Estrategia de automatización
- **Gherkin (BDD) + Page Object Model**: `.feature` → *steps* → Page Objects; fixtures (sesión iniciada, cliente API, reserva con teardown).
- **Selección dinámica** por precio leído desde la UI; montos en centavos.
- **Independencia:** cada test crea su propio contexto/datos; ejecutable en cualquier orden y en paralelo.
- **Capas:** UI (flujos) / API (cliente + tests) / performance (script k6) separados pero en un repo.
- **Etiquetas Gherkin:** `@smoke`, `@regression`, `@ui`, `@api` para ejecutar subconjuntos (`npm run test:smoke`).

## Criterios de entrada / salida
**Entrada:** ambientes accesibles (SauceDemo y Restful Booker responden), credenciales disponibles, dependencias instaladas, warm-up exitoso.
**Salida:** 100% de pruebas P1/P2 en verde (excepto defectos conocidos documentados con `test.fail`), sin defectos críticos/altos abiertos sin justificar, reportes generados y publicados, prueba de carga ejecutada y analizada.
