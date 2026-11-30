Para el desarrollo de los .md me ayude con la IA, K6 tambien me ayude ya que no tenia conocimiento intente desarrollarlo lo mejor posible, tambien deje un paso a paso de como se ejecuto
<div align="center">

# 🧪 QA Automation — UI, API, Performance y CI/CD

**Prueba técnica de aseguramiento de calidad automatizado**

[![Playwright](https://img.shields.io/badge/Playwright-1.49%2B-2EAD33?logo=playwright&logoColor=white)](https://playwright.dev/)
[![TypeScript](https://img.shields.io/badge/TypeScript-5.5%2B-3178C6?logo=typescript&logoColor=white)](https://www.typescriptlang.org/)
[![Gherkin](https://img.shields.io/badge/Gherkin-playwright--bdd-23D96C)](https://github.com/vitalets/playwright-bdd)
[![k6](https://img.shields.io/badge/Performance-k6-7D64FF?logo=k6&logoColor=white)](https://k6.io/)
[![GitHub Actions](https://img.shields.io/badge/CI-GitHub_Actions-2088FF?logo=githubactions&logoColor=white)](https://github.com/features/actions)

</div>

Repositorio de automatización que integra pruebas de interfaz de usuario (UI), API y rendimiento en una misma solución. Utiliza **Playwright + TypeScript**, escenarios **Gherkin** implementados con `playwright-bdd`, el patrón **Page Object Model (POM)** y un pipeline de **GitHub Actions**.

> **Nota:** los resultados de la sección [Resultados de ejecución](#-resultados-de-ejecución) corresponden a ejecuciones concretas (con fecha indicada) y pueden variar entre corridas, porque los servicios bajo prueba son públicos y compartidos. Lo marcado como *Pendiente de registrar* aún no tiene un resultado confirmado.

---

## 📚 Índice

- [🎯 Objetivo y alcance](#-objetivo-y-alcance)
- [🧰 Tecnologías](#-tecnologías)
- [🗂️ Estructura del proyecto](#️-estructura-del-proyecto)
- [⚙️ Requisitos previos](#️-requisitos-previos)
- [🚀 Instalación y configuración](#-instalación-y-configuración)
- [🧪 Ejecución de pruebas](#-ejecución-de-pruebas)
- [🌐 Pruebas de API](#-pruebas-de-api)
- [⚡ Pruebas de rendimiento con k6](#-pruebas-de-rendimiento-con-k6)
- [🔄 Pipeline de GitHub Actions](#-pipeline-de-github-actions)
- [📊 Reportes y evidencias](#-reportes-y-evidencias)
- [🧑‍💻 Guía para ampliar el proyecto](#-guía-para-ampliar-el-proyecto)
- [🛠️ Solución de problemas](#️-solución-de-problemas)
- [📖 Documentación complementaria](#-documentación-complementaria)
- [📈 Resultados de ejecución](#-resultados-de-ejecución)

---

## 🎯 Objetivo y alcance

Validar distintos niveles de calidad de aplicaciones web mediante automatización:

| Tipo de prueba | Sistema bajo prueba | Alcance |
|---|---|---|
| UI | [SauceDemo](https://www.saucedemo.com/) | Inicio de sesión, catálogo, selección dinámica de productos, carrito y checkout |
| API | [Restful Booker](https://restful-booker.herokuapp.com/) | Ciclo de vida de reservas, validaciones positivas y negativas |
| Rendimiento | Restful Booker — `GET /booking` | Carga con usuarios virtuales, métricas de latencia, errores y checks |
| CI/CD | GitHub Actions | Ejecución automatizada de las suites y publicación de reportes como artefactos |

Los servicios bajo prueba son públicos y externos al repositorio. Su disponibilidad, latencia y comportamiento pueden variar; interpreta los resultados considerando esa dependencia.

## 🧰 Tecnologías

| Tecnología | Uso en este proyecto |
|---|---|
| **Playwright Test** | Runner de pruebas, automatización de navegador, solicitudes API, aserciones y reportes |
| **TypeScript** | Tipado estático y organización del código de automatización |
| **Gherkin** | Especificación de escenarios con lenguaje `Dado`, `Cuando` y `Entonces` |
| **playwright-bdd** | Genera pruebas de Playwright a partir de archivos `.feature` y conecta los pasos con el código TypeScript |
| **Page Object Model (POM)** | Encapsula selectores y acciones de las páginas UI |
| **k6** | Genera carga y mide el comportamiento del endpoint `GET /booking` |
| **GitHub Actions** | Ejecuta pruebas en integración continua y conserva los reportes como artefactos |
| **Node.js / npm** | Entorno de ejecución y administración de dependencias |

## 🗂️ Estructura del proyecto

```text
qa-technical-test/
├── .github/
│   └── workflows/
│       └── qa-pipeline.yml       # Pipeline CI/CD
├── api/
│   ├── clients/
│   │   └── bookingClient.ts      # Cliente HTTP de Restful Booker
│   ├── data/
│   │   └── bookingData.ts        # Datos para reservas
│   ├── features/                 # Escenarios Gherkin de API
│   ├── steps/                    # Implementación de pasos API
│   ├── fixtures.ts               # Contexto, cliente y limpieza de datos
│   └── global-setup.ts           # Preparación / warm-up de API
├── documentation/
│   ├── evidencias/               # Evidencias manuales
│   ├── 01-estrategia-de-pruebas.md
│   ├── 02-casos-de-prueba.md
│   ├── 03-reporte-de-hallazgos.md
│   ├── 04-analisis-de-performance.md
│   └── 05-feedback-y-conclusiones.md
├── performance/
│   └── get-booking-load.js       # Escenario de carga k6
├── pipeline/
│   └── demo/
│       └── intentional-failure.spec.ts # Falla controlada para CI
├── reports/                      # Reportes generados (no son código fuente)
├── ui/
│   ├── data/                     # Datos de UI
│   ├── features/                 # Escenarios Gherkin de UI
│   ├── pages/                    # Page Objects
│   ├── steps/                    # Step definitions
│   ├── utils/                    # Utilidades de productos y dinero
│   └── fixtures.ts               # Fixtures de UI
├── .gitignore
├── package.json
├── package-lock.json
├── playwright.config.ts
└── tsconfig.json
```

### Flujo de automatización BDD + POM

1. **Feature (`.feature`):** describe el comportamiento esperado en lenguaje Gherkin.
2. **Steps (`.steps.ts`):** implementa los pasos y coordina las acciones del escenario.
3. **Page Object (`ui/pages`):** encapsula localizadores y operaciones de cada pantalla.
4. **Fixture:** prepara el contexto y los objetos necesarios para el escenario.
5. **Playwright:** ejecuta las pruebas, las aserciones y genera los reportes.

En API, los escenarios y steps utilizan `BookingClient` para centralizar las llamadas HTTP. Las fixtures administran el contexto y la limpieza de los datos creados.

---

## ⚙️ Requisitos previos

| Herramienta | Requisito |
|---|---|
| Node.js | Versión 18 o superior (el pipeline utiliza Node.js 20) |
| npm | Incluido con Node.js |
| Git | Para clonar y versionar el repositorio |
| Chromium de Playwright | Necesario para las pruebas UI |
| k6 | Necesario únicamente para las pruebas de rendimiento |

Comprueba las versiones instaladas:

```bash
node --version
npm --version
git --version
k6 version
```

La última instrucción aplica cuando k6 ya está instalado. Consulta la [guía oficial de instalación de k6](https://grafana.com/docs/k6/latest/set-up/install-k6/).

## 🚀 Instalación y configuración

### 1. Clonar el repositorio

Sustituye la URL de ejemplo por la URL real de tu repositorio:

```bash
git clone <URL_DEL_REPOSITORIO>
cd qa-technical-test
```

### 2. Instalar dependencias

Desde la carpeta donde se encuentra `package.json`:

```bash
npm ci
```

`npm ci` instala las versiones fijadas en `package-lock.json`. Si estás desarrollando y necesitas actualizar dependencias de forma intencional, utiliza `npm install`.

### 3. Instalar Chromium

```bash
npx playwright install chromium
```

En Linux/CI, cuando se necesiten también las dependencias del sistema:

```bash
npx playwright install --with-deps chromium
```

### 4. Verificar la instalación

```bash
npm run typecheck
npx bddgen
```

El primer comando valida TypeScript. El segundo genera los specs de Playwright a partir de los archivos Gherkin.

### 5. Variables de entorno

El proyecto contempla valores por defecto. Puedes sobrescribirlos mediante variables de entorno sin modificar el código.

| Variable | Valor por defecto | Uso |
|---|---|---|
| `UI_BASE_URL` | `https://www.saucedemo.com` | URL base para UI |
| `API_BASE_URL` | `https://restful-booker.herokuapp.com` | URL base para API |
| `SAUCE_USER` | `standard_user` | Usuario de SauceDemo |
| `SAUCE_PASSWORD` | `secret_sauce` | Contraseña de SauceDemo |
| `RB_USER` | `admin` | Usuario de Restful Booker |
| `RB_PASSWORD` | `password123` | Contraseña de Restful Booker |
| `RESPONSE_TIME_MS` | `3000` | Umbral de tiempo de respuesta utilizado por las validaciones API |
| `BASE_URL` | `https://restful-booker.herokuapp.com` | URL base leída por el script k6 |

No publiques credenciales, tokens ni secretos en el repositorio. Para CI, utiliza GitHub Secrets si necesitas configurar valores privados.

**Windows PowerShell (sesión actual):**

```powershell
$env:UI_BASE_URL="https://www.saucedemo.com"
$env:API_BASE_URL="https://restful-booker.herokuapp.com"
```

**Git Bash (sesión actual):**

```bash
export UI_BASE_URL="https://www.saucedemo.com"
export API_BASE_URL="https://restful-booker.herokuapp.com"
```

---

## 🧪 Ejecución de pruebas

Ejecuta los comandos desde la raíz del proyecto.

| Comando | Qué hace |
|---|---|
| `npm run test:ui` | Genera specs BDD y ejecuta el proyecto UI contra SauceDemo |
| `npm run test:api` | Genera specs BDD y ejecuta el proyecto API contra Restful Booker |
| `npm run test:all` | Ejecuta las suites UI y API |
| `npm run test:smoke` | Ejecuta los escenarios etiquetados `@smoke` de UI y API |
| `npm run test:ui:headed` | Ejecuta UI mostrando el navegador |
| `npm run typecheck` | Ejecuta TypeScript sin emitir archivos (`tsc --noEmit`) |
| `npm run report` | Abre el reporte HTML de Playwright ya generado |
| `npm run bddgen` | Genera los specs de Playwright desde los `.feature` |
| `npm run perf` | Ejecuta k6 y guarda el resumen JSON |
| `npm run perf:report` | Ejecuta k6 y exporta el reporte HTML y el resumen JSON |

### Ejecutar un escenario específico

Puedes filtrar por el nombre del escenario o por una etiqueta de Gherkin. Primero genera los specs:

```bash
npx bddgen
npx playwright test --project=ui --grep "Flujo 1"
```

Para filtrar por etiqueta:

```bash
npx bddgen
npx playwright test --project=ui --grep "@smoke"
```

Para listar las pruebas generadas:

```bash
npx bddgen
npx playwright test --list
```

### UI: flujos cubiertos

Los archivos `.feature` de `ui/features/` describen los escenarios de login, compra y carrito. La automatización lee los productos mostrados en el catálogo y realiza selección dinámica según sus precios; los cálculos monetarios se gestionan con utilidades específicas.

Para observar el navegador durante la ejecución:

```bash
npm run test:ui:headed
```

---

## 🌐 Pruebas de API

La suite API utiliza Playwright `APIRequestContext` y el cliente `api/clients/bookingClient.ts` para interactuar con Restful Booker.

El ciclo de vida de reserva automatizado contempla:

1. Crear una reserva (`POST /booking`).
2. Consultar la reserva mediante el identificador dinámico (`GET /booking/{id}`).
3. Actualizar la reserva (`PUT /booking/{id}`).
4. Consultar y comprobar los cambios.
5. Eliminar la reserva (`DELETE /booking/{id}`).
6. Verificar que la reserva ya no esté disponible.

También existen escenarios de validación y comportamiento negativo. Los hallazgos conocidos se documentan en `documentation/03-reporte-de-hallazgos.md`; revisa ese archivo antes de interpretar una respuesta no exitosa como un defecto nuevo.

Ejecuta la suite:

```bash
npm run test:api
```

Revisa códigos HTTP, estructura de respuesta, campos obligatorios, consistencia de los datos y tiempos de respuesta. Los identificadores deben obtenerse dinámicamente; evita depender de IDs fijos.

---

## ⚡ Pruebas de rendimiento con k6

### ¿Qué valida esta prueba?

[k6](https://k6.io/) es una herramienta de pruebas de carga. En este repositorio se utiliza para enviar solicitudes `GET /booking` a Restful Booker y observar latencia, errores, checks y comportamiento durante una carga definida.

Script: `performance/get-booking-load.js`

### Perfil de carga configurado

| Parámetro | Configuración |
|---|---:|
| Endpoint | `GET /booking` |
| Warm-up | Hasta 5 intentos antes de la medición |
| Usuarios virtuales objetivo | 10 VUs |
| Ramp-up | 30 segundos para alcanzar 10 VUs |
| Carga sostenida | 2 minutos con 10 VUs |
| Think time | 1 segundo entre iteraciones |
| Duración aproximada del escenario | 2 minutos y 30 segundos, más el warm-up |

Un **VU (Virtual User)** es una ejecución virtual que realiza iteraciones del escenario. El **ramp-up** aumenta gradualmente la cantidad de VUs; la fase sostenida mantiene la carga objetivo durante el tiempo indicado.

### Umbrales definidos en el script

| Métrica | Umbral configurado | Interpretación |
|---|---:|---|
| `http_req_failed` | Menor a 1 % | Proporción de solicitudes HTTP fallidas |
| `http_req_duration` P90 | Menor a 1500 ms | El 90 % de las solicitudes debe responder dentro de ese tiempo |
| `http_req_duration` P95 | Menor a 2000 ms | El 95 % de las solicitudes debe responder dentro de ese tiempo |
| `checks` | Mayor a 99 % | Porcentaje de verificaciones funcionales que pasan |

**Conceptos importantes:**

- **avg:** tiempo promedio de respuesta.
- **P90:** el 90 % de las solicitudes tuvo una duración igual o inferior a ese valor.
- **P95:** el 95 % de las solicitudes tuvo una duración igual o inferior a ese valor.
- **Throughput:** cantidad de solicitudes procesadas por unidad de tiempo (habitualmente req/s).
- **Error rate:** proporción de solicitudes que fallaron.
- **Checks:** verificaciones del script, por ejemplo status HTTP 200, respuesta tipo arreglo y presencia de `bookingid`.
- **Threshold:** criterio automático que hace que k6 marque la prueba como fallida si no se cumple.

### Ejecutar k6

Primero confirma que k6 está instalado:

```bash
k6 version
```

Ejecutar la prueba y guardar el resumen JSON:

```bash
npm run perf
```

Ejecutar la prueba y exportar el reporte HTML:

```bash
npm run perf:report
```

> **Importante:** `npm run perf:report` vuelve a ejecutar la prueba; no convierte una ejecución anterior. Si solo necesitas revisar la ejecución ya realizada, abre los archivos existentes en `reports/performance/`.

Para cambiar la URL base únicamente para esa ejecución:

**PowerShell:**

```powershell
$env:BASE_URL="https://restful-booker.herokuapp.com"
npm run perf:report
```

**Git Bash:**

```bash
BASE_URL="https://restful-booker.herokuapp.com" npm run perf:report
```

### Archivos generados

| Archivo | Contenido |
|---|---|
| `reports/performance/summary.json` | Resumen estructurado de métricas de k6 |
| `reports/performance/report.html` | Dashboard HTML exportado por el comando `perf:report`, si la versión/configuración de k6 lo permite |

Abre el HTML en el navegador:

**Windows / PowerShell:**

```powershell
Start-Process reports/performance/report.html
```

**Git Bash:**

```bash
explorer.exe reports/performance
```

Luego abre `report.html`.

### Cómo analizar los resultados

1. Comprueba si k6 terminó sin errores de ejecución.
2. Compara `http_req_failed` con el límite de 1 %.
3. Compara P90 y P95 con 1500 ms y 2000 ms.
4. Verifica que `checks` sea superior al 99 %.
5. Revisa avg, throughput y máximos para complementar el análisis.
6. Registra los valores reales y las observaciones en `documentation/04-analisis-de-performance.md`.

Que el proceso termine no significa automáticamente que el servicio haya cumplido los umbrales. La prueba depende de un servicio público compartido; los resultados pueden variar entre ejecuciones y no representan por sí solos una garantía de capacidad en producción.

---

## 🔄 Pipeline de GitHub Actions

El workflow está definido en:

```text
.github/workflows/qa-pipeline.yml
```

### ¿Cuándo se ejecuta?

- En cada `push`.
- En cada `pull_request`.
- Manualmente mediante `workflow_dispatch` desde la pestaña **Actions**.

El workflow utiliza Node.js 20 e instala las dependencias con `npm ci`.

### Jobs del pipeline

| Job | Responsabilidad | Artefacto |
|---|---|---|
| `ui-tests` | Ejecuta UI y el proyecto de demo de fallo controlado | `reporte-ui` |
| `api-tests` | Ejecuta las pruebas API | `reporte-api` |
| `performance` | Instala k6 y ejecuta el escenario de carga | `reporte-performance` |
| `resultado` | Resume los estados y determina el resultado global | Resumen del workflow |

El job `performance` tiene `continue-on-error: true`: es informativo y no bloquea por sí solo el resultado global. El resultado final falla si los jobs UI o API no terminan correctamente. Por ello, revisa siempre las métricas del job de rendimiento aunque el pipeline global aparezca exitoso.

### Ejecutar manualmente

1. Abre el repositorio en GitHub.
2. Selecciona **Actions**.
3. Abre el workflow **QA Pipeline**.
4. Haz clic en **Run workflow**.
5. Selecciona la rama.
6. Define `force_failure`:
   - `false`: ejecución normal.
   - `true`: activa la prueba intencional de `pipeline/demo/intentional-failure.spec.ts`.
7. Haz clic en **Run workflow** y abre la ejecución para revisar los jobs.

### Evidencia de ejecución exitosa y fallida

- **Ejecución exitosa:** ejecuta el workflow con `force_failure = false` y guarda la URL del run y una captura del resumen.
- **Fallo controlado:** ejecuta con `force_failure = true` y conserva la URL y captura del job fallido.
- Después de la demostración, vuelve a ejecutar con `force_failure = false` para dejar una ejecución normal como referencia.

No modifiques la prueba intencional para simular un defecto real. Su objetivo es comprobar que el pipeline detecta una falla.

### Descargar artefactos

1. Entra al run de GitHub Actions.
2. Abre **Summary**.
3. Ubica la sección **Artifacts**.
4. Descarga `reporte-ui`, `reporte-api` y `reporte-performance` cuando estén disponibles.
5. Conserva los ZIP descargados junto con la evidencia del run.

Los artefactos se configuran con una retención de 14 días en el workflow. Descárgalos antes de que expire ese plazo.

---

## 📊 Reportes y evidencias

### Reportes locales

| Reporte | Ruta | Cómo consultarlo |
|---|---|---|
| Playwright HTML | `reports/html/` | `npm run report` |
| JUnit XML | `reports/junit/results.xml` | Herramientas compatibles con JUnit |
| Cucumber HTML | `reports/cucumber/report.html` | Abrir el archivo HTML |
| Resultados y adjuntos Playwright | `reports/test-results/` | Revisar archivos generados por la ejecución |
| k6 JSON | `reports/performance/summary.json` | Abrir con editor o visor JSON |
| k6 HTML | `reports/performance/report.html` | Abrir en navegador |

Los reportes se generan al ejecutar las suites correspondientes. Si una ruta no existe, ejecuta primero la prueba que la produce.

### Evidencias recomendadas

Guarda capturas y archivos con nombres descriptivos, sin incluir credenciales ni información sensible. La carpeta `documentation/evidencias/` está preparada para organizar las evidencias manuales.

| Tipo | Evidencia sugerida |
|---|---|
| UI | Catálogo, carrito, checkout, totales y confirmación |
| API | Reporte de escenarios, códigos HTTP y validaciones |
| Performance | `summary.json`, `report.html` y análisis de P90/P95/errores |
| Pipeline | Capturas de una ejecución exitosa y otra fallida controlada |
| Documentación | Matriz QA, estrategia, casos y hallazgos |

Ejemplo de organización para evidencias:

```text
documentation/evidencias/
├── ui/
├── api/
├── performance/
└── pipeline/
```

Crea estas subcarpetas si las necesitas. No agregues capturas ficticias ni reportes sin verificar.

---

## 🧑‍💻 Guía para ampliar el proyecto

### Agregar un escenario UI con Gherkin

1. Crea o actualiza un archivo `.feature` dentro de `ui/features/`.
2. Escribe el escenario en español con `Dado`, `Cuando` y `Entonces`.
3. Usa una etiqueta como `@smoke` si debe participar en la suite Smoke.
4. Implementa los pasos correspondientes en `ui/steps/`.
5. Reutiliza un Page Object existente o crea uno nuevo en `ui/pages/`.
6. Ejecuta `npx bddgen` y luego `npm run test:ui`.
7. Revisa el reporte HTML y conserva la evidencia pertinente.

Ejemplo de estructura Gherkin:

```gherkin
# language: es
Característica: Validación de una funcionalidad

  @smoke
  Escenario: El usuario realiza una acción válida
    Dado que el usuario se encuentra en la aplicación
    Cuando realiza la acción requerida
    Entonces se muestra el resultado esperado
```

Adapta los pasos a las definiciones existentes; el ejemplo es una plantilla y no una prueba ya implementada.

### Crear o modificar un Page Object

1. Crea el archivo dentro de `ui/pages/`, usando un nombre descriptivo terminado en `Page.ts`.
2. Define localizadores y acciones de la pantalla en esa clase.
3. Mantén los detalles de interacción dentro del Page Object.
4. Llama sus métodos desde los steps; evita duplicar selectores en múltiples archivos.
5. Si corresponde, registra el objeto en `ui/fixtures.ts`.
6. Ejecuta la suite UI para validar el cambio.

### Agregar una prueba API

1. Define el escenario en `api/features/`.
2. Implementa los pasos en `api/steps/booking.steps.ts` o en un archivo específico si el alcance crece.
3. Reutiliza `api/clients/bookingClient.ts` para las llamadas HTTP.
4. Usa datos dinámicos y evita IDs estáticos.
5. Asegura la limpieza de los recursos creados, incluso si ocurre una aserción fallida.
6. Ejecuta `npm run test:api`.

### Ampliar el escenario de k6

1. Revisa `performance/get-booking-load.js`.
2. Define el endpoint, método y validaciones necesarios.
3. Ajusta VUs, etapas y duración de acuerdo con el objetivo de prueba.
4. Establece thresholds medibles y justificados.
5. Ejecuta `npm run perf` durante el desarrollo y `npm run perf:report` si necesitas el dashboard HTML.
6. Documenta las métricas reales en `documentation/04-analisis-de-performance.md`.

No aumentes la carga sobre servicios públicos sin considerar sus condiciones de uso y el impacto que puede generar.

### Buenas prácticas

- Mantén separados escenarios, steps, Page Objects, datos y clientes HTTP.
- Prefiere localizadores accesibles y estables.
- Evita pausas fijas (`sleep`) en pruebas UI; utiliza esperas y aserciones de Playwright.
- No compartas estado global entre escenarios.
- Genera y limpia los datos API de forma controlada.
- Utiliza nombres descriptivos y aserciones enfocadas.
- Mantén dependencias y `package-lock.json` sincronizados.
- Revisa los reportes antes de declarar una suite exitosa.
- No guardes secretos en el código ni en las evidencias.

---

## 🛠️ Solución de problemas

| Síntoma | Qué revisar |
|---|---|
| `k6: command not found` | Instala k6 y verifica que su carpeta esté en el `PATH`. Cierra y vuelve a abrir la terminal y ejecuta `k6 version`. |
| No se encuentra `report.html` | Confirma que ejecutaste `npm run perf:report` y revisa la salida de k6 y la versión instalada. |
| No se encuentra el reporte Playwright | Ejecuta primero la suite correspondiente y después `npm run report`. |
| Falla la instalación de Chromium | Ejecuta `npx playwright install chromium`; en Linux/CI usa `npx playwright install --with-deps chromium`. |
| `bddgen` no genera pruebas | Comprueba que los `.feature` y steps estén en las rutas configuradas en `playwright.config.ts`. |
| Falla una llamada a Restful Booker | Verifica conectividad, disponibilidad del servicio público, URL base y respuesta HTTP. |
| Pipeline rojo | Abre el job fallido, revisa el log del paso y descarga los artefactos disponibles. |

Para más información consulta la documentación oficial:

- [Playwright](https://playwright.dev/docs/intro)
- [playwright-bdd](https://github.com/vitalets/playwright-bdd)
- [k6 — documentación](https://grafana.com/docs/k6/latest/)
- [GitHub Actions](https://docs.github.com/actions)

## 📖 Documentación complementaria

| Documento | Contenido |
|---|---|
| [Estrategia de pruebas](documentation/01-estrategia-de-pruebas.md) | Alcance, tipos de prueba, riesgos y criterios |
| [Escenarios y casos](documentation/02-casos-de-prueba.md) | Casos priorizados y datos de prueba |
| [Reporte de hallazgos](documentation/03-reporte-de-hallazgos.md) | Hallazgos identificados y observaciones |
| [Análisis de performance](documentation/04-analisis-de-performance.md) | Diseño, resultados e interpretación de k6 |
| [Feedback y conclusiones](documentation/05-feedback-y-conclusiones.md) | Conclusiones y oportunidades de mejora |

## 📈 Resultados de ejecución

Datos obtenidos de ejecuciones reales, en entorno local (hora UTC-5). Pueden variar entre corridas porque los servicios bajo prueba son públicos y compartidos.

| Suite | Resultado real | Evidencia / enlace |
|---|---|---|
| UI | **7 de 7 pruebas aprobadas** (0 fallidas, 0 *flaky*, 0 omitidas) en 9.1 s — ejecución del 28/11/2026, 21:07 | `reports/html/`, `reports/junit/results.xml`, `reports/cucumber/report.html` |
| API | Pendiente de registrar | `reports/html/` o artefacto `reporte-api` |
| Performance | **Umbrales cumplidos:** P90 153 ms, P95 155 ms, 0 % de errores, 100 % de checks y 7.7 req/s promedio con 10 VUs — ejecución del 27/11/2026, 13:34 | `reports/performance/summary.json`, `reports/performance/report.html` y [análisis](documentation/04-analisis-de-performance.md) |
| GitHub Actions — ejecución normal | Pendiente de registrar | URL del run |
| GitHub Actions — fallo controlado | Pendiente de registrar | URL del run |

**Detalle UI:** Flujo 1 (compra con validación de Subtotal + Impuesto = Total) 1/1 · Flujo 2 (carrito y validaciones de checkout) 4/4, es decir, 1 escenario y 3 ejemplos de campos obligatorios · Login con credenciales no válidas 2/2.

### Conclusión

- **UI:** los 7 escenarios automatizados pasaron: orden por precio, Subtotal + Impuesto = Total con impuesto del 8 %, confirmación de compra, eliminación del producto más caro del carrito, validación de cada campo obligatorio del checkout y mensajes de error de login. Las pruebas automatizadas no arrojaron fallos.
- **Performance:** `GET /booking` soportó la carga definida (ramp-up de 30 s y 2 min sostenidos con 10 VUs): P90 de 153 ms (umbral < 1500 ms), P95 de 155 ms (umbral < 2000 ms), 0 % de errores y 3,504 de 3,504 checks. La latencia se mantuvo estable durante toda la prueba. Al ser un servicio público y compartido, el resultado no es extrapolable a producción.
- **API y pipeline:** pendientes de registrar. Los hallazgos de API del [reporte de hallazgos](documentation/03-reporte-de-hallazgos.md) siguen sin confirmarse hasta contar con una ejecución real de esa suite.

---

<div align="center">

**QA Automation · Playwright · TypeScript · Gherkin · POM · API · k6 · GitHub Actions**

</div>
