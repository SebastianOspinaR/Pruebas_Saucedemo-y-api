# 3. Reporte de hallazgos

> ⚠️ **Importante antes de entregar:** D-01 es un hallazgo candidato implementado como prueba condicional. D-02 es una observación de contrato, no un defecto confirmado. D-03 y D-04 son hipótesis pendientes de reproducción. Confirma cada comportamiento en una ejecución real, adjunta evidencia y elimina o reclasifica lo que no se reproduzca. No entregues evidencia que no hayas obtenido tú.

**Ambiente común:** Restful Booker (https://restful-booker.herokuapp.com) — API pública, versión vigente a la fecha de ejecución. Cliente: Playwright Test / curl. Fecha: ____ . Evidencia: `reports/` y `documentation/evidencias/`.

---
### D-01 — POST /booking responde 500 ante payload incompleto
- **Severidad:** Media
- **Descripción:** Al crear una reserva omitiendo campos obligatorios, la API responde error de servidor en lugar de validar la entrada.
- **Pasos:** 1) `POST /booking` con `Content-Type: application/json` y body `{"firstname":"Solo nombre"}`. 2) Observar respuesta.
- **Resultado esperado:** `400 Bad Request` con mensaje de validación.
- **Resultado actual:** `500 Internal Server Error` (`Internal Server Error`).
- **Evidencia:** escenario `Crear una reserva con campos obligatorios faltantes debería responder 400` (`api/features/reserva-validaciones.feature`, marcado con `test.fail`), captura de curl/Postman.
- **Análisis:** un 5xx ante error del cliente enmascara problemas reales de disponibilidad en monitoreo y no orienta al consumidor.

### OBS-01 — DELETE /booking/{id} responde 201 Created (observación por validar)
- **Clasificación:** Observación; no se declara defecto sin contrastar el contrato aplicable.
- **Descripción:** La eliminación exitosa puede devolver `201 Created`; validar contra la documentación vigente del servicio antes de levantar un defecto.
- **Pasos:** 1) Crear reserva. 2) `DELETE /booking/{id}` con token válido.
- **Esperado:** Según contrato/documentación vigente de Restful Booker.
- **Actual:** El proyecto espera `201`; confirmar en ejecución y documentar como comportamiento observado.
- **Evidencia:** paso 6 del test de ciclo de vida (la aserción documenta el 201).
- **Análisis:** No concluir incumplimiento únicamente por el código; comparar con el contrato publicado y con las expectativas del consumidor.

### CANDIDATO D-03 — Valores inválidos de negocio (pendiente de reproducción)
- **Severidad:** Media
- **Pasos:** `POST /booking` con `"totalprice": -50` y `checkin: 2026-12-10`, `checkout: 2026-12-01`.
- **Esperado:** `400` con validación de reglas de negocio.
- **Actual (verificar):** `200` y la reserva se crea.
- **Evidencia:** pendiente (caso API-09, ejecutarlo manualmente y adjuntar).

### CANDIDATO D-04 — Comportamiento ante negociación de contenido (pendiente de reproducción)
- **Severidad:** Baja
- **Pasos:** `GET /booking/{id}` con `Accept: text/plain` o sin él en `PUT`.
- **Esperado:** respuesta negociada o `406`.
- **Actual (verificar):** `418 I'm a teapot` en algunos casos.
- **Evidencia:** pendiente (ejecutar con curl y adjuntar).

---
### Observaciones de ambiente (no son defectos)
- Latencia de arranque en frío de Heroku en la primera petición → mitigada con warm-up.
- Servicio público compartido: otros usuarios pueden modificar/crear datos; por eso se evita depender de ids fijos.

*(Añade aquí cualquier defecto real que encuentres durante tu ejecución de SauceDemo, con el mismo formato.)*
