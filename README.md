# QA Technical Test — UI, API, Performance y CI/CD

Repositorio único con tres suites sobre dos sistemas públicos:

| Suite | Sistema | Herramienta |
|---|---|---|
| UI | [SauceDemo](https://www.saucedemo.com) | Playwright + TypeScript + **Gherkin (playwright-bdd)** + POM |
| API | [Restful Booker](https://restful-booker.herokuapp.com/apidoc/index.html) | Playwright (APIRequestContext) + **Gherkin (playwright-bdd)** |
| Performance | Restful Booker `GET /booking` | k6 |
| CI/CD | — | GitHub Actions |

## Estructura
```
qa-technical-test/
├── ui/
│   ├── features/       # Escenarios Gherkin (.feature) en español
│   ├── steps/          # Step definitions (Dado/Cuando/Entonces → llaman a los Page Objects)
│   ├── pages/          # Page Objects (Login, Inventory, Cart, Checkout)
│   ├── utils/          # money.ts (centavos), products.ts (min/max, orden)
│   ├── data/           # Credenciales, datos de envío, tasa de impuesto
│   └── fixtures.ts     # Fixtures + contexto del escenario
├── api/
│   ├── features/       # Escenarios Gherkin de la API
│   ├── steps/          # Step definitions de la API
│   ├── clients/        # BookingClient (headers, auth, tiempos)
│   ├── data/           # Generador de reservas
│   ├── fixtures.ts     # token, client y contexto con teardown
│   └── global-setup.ts # Warm-up
├── performance/        # Script k6 de carga
├── pipeline/demo/      # Test de fallo intencional (solo con FORCE_FAILURE=true)
├── .github/workflows/  # qa-pipeline.yml
├── reports/            # Salidas generadas (html, cucumber, junit, performance)
├── documentation/      # Estrategia, casos, hallazgos, performance, feedback, evidencias
└── playwright.config.ts
```

## Requisitos
- Node.js ≥ 18 (probado con 20) y npm
- [k6](https://grafana.com/docs/k6/latest/set-up/install-k6/) (solo para performance)
- Acceso a internet (los sistemas bajo prueba son públicos)

## Instalación
```bash
npm ci                              # o: npm install
npx playwright install chromium     # navegador para UI
```

## Configuración (opcional, hay valores por defecto)
| Variable | Default |
|---|---|
| `UI_BASE_URL` | https://www.saucedemo.com |
| `API_BASE_URL` | https://restful-booker.herokuapp.com |
| `SAUCE_USER` / `SAUCE_PASSWORD` | standard_user / secret_sauce |
| `RB_USER` / `RB_PASSWORD` | admin / password123 |
| `RESPONSE_TIME_MS` | 3000 (umbral de tiempo de respuesta API) |

## Ejecución
```bash
npm run test:ui          # bddgen (genera specs desde los .feature) + Playwright: SauceDemo
npm run test:api         # Ciclo de vida de reserva + negativos (Restful Booker)
npm run test:all         # UI + API
npm run test:smoke       # solo escenarios @smoke (UI + API)
npx bddgen && npx playwright test --project=ui --grep "Flujo 1"   # un escenario por nombre

npm run perf:report      # k6: 10 VUs, ramp-up 30 s, 2 min (genera HTML + JSON)
```

### Pipeline (GitHub Actions)
- Se ejecuta automáticamente en **push** y **pull_request**; también manualmente (*Actions → QA Pipeline → Run workflow*).
- Etapas: checkout → instalar dependencias → ejecutar UI / API / performance → publicar reportes como artefactos → job `resultado` que indica éxito o fallo.
- **Ejecución fallida (evidencia):** *Run workflow* marcando `force_failure = true` (activa el test de `pipeline/demo`), o abrir un PR que rompa una aserción.
- **Ejecución exitosa:** cualquier push con `force_failure` desactivado.
- El job de performance es informativo (`continue-on-error`) porque depende de un servicio público compartido.

## Generación de reportes
| Reporte | Ubicación | Cómo verlo |
|---|---|---|
| HTML Playwright (UI/API, con trazas, screenshots, video en fallos) | `reports/html/` | `npm run report` |
| HTML Cucumber (escenarios y pasos Gherkin) | `reports/cucumber/report.html` | abrir el HTML |
| JUnit XML | `reports/junit/results.xml` | CI / herramientas externas |
| Performance k6 | `reports/performance/report.html`, `summary.json` | abrir el HTML |
| En CI | Artefactos `reporte-ui`, `reporte-api`, `reporte-performance` | pestaña *Summary* del run |

## Resultados
> Completa esta sección con tu ejecución real antes de entregar.

- UI: __ / __ pruebas en verde — evidencia: `documentation/evidencias/`
- API: __ / __ en verde (D-01 documentado con `test.fail`)
- Performance: ver [`documentation/04-analisis-de-performance.md`](documentation/04-analisis-de-performance.md)
- Pipeline: ejecución exitosa → <URL del run>; ejecución fallida → <URL del run>

## Documentación
1. [Estrategia de pruebas](documentation/01-estrategia-de-pruebas.md)
2. [Escenarios y casos](documentation/02-casos-de-prueba.md)
3. [Reporte de hallazgos](documentation/03-reporte-de-hallazgos.md)
4. [Análisis de performance](documentation/04-analisis-de-performance.md)
5. [Feedback y conclusiones](documentation/05-feedback-y-conclusiones.md)
6. [Guía de evidencias](documentation/06-guia-de-evidencias.md)

## Decisiones técnicas relevantes
- **Gherkin + POM con `playwright-bdd`:** los `.feature` (en español) son la especificación legible por negocio; los *steps* solo orquestan los Page Objects. `bddgen` genera specs de Playwright, por lo que se conservan el runner, las fixtures, el paralelismo, trazas y reportes de Playwright.
- **Un solo runner (Playwright) para UI y API:** menos mantenimiento, un reporte y un pipeline.
- **Contexto por escenario (`ctx`):** reemplaza al "World" de Cucumber para compartir datos entre pasos sin variables globales; cada escenario obtiene uno nuevo (independencia).
- **Sin `Thread.sleep`/sleeps fijos:** solo auto-wait y aserciones web-first (`expect(...).toHaveText`, `toHaveCount`, `toHaveURL`).
- **Selección dinámica por precio:** el catálogo se lee de la UI y se calcula mínimo/máximo; sin nombres ni posiciones fijas. Para el Flujo 2 se eligen productos con precios distintos para que el "más caro" sea inequívoco.
- **Dinero en centavos (enteros):** evita errores de punto flotante en `Subtotal + Tax = Total`.
- **Independencia:** cada test usa un contexto nuevo (UI) o crea y limpia sus propios datos (API: fixture `booking` con teardown + `finally`).
- **Warm-up** en API (`globalSetup`) y en k6 (`setup()`).
- **Defectos conocidos documentados sin romper el pipeline:** el paso *"que se conoce el defecto D-01…"* aplica `test.fail()`; la aserción de DELETE=201 documenta D-02.
- **Perfil de carga:** ramp-up 30 s + 2 min sostenidos (≈ 2:30 totales) con think time de 1 s.
