# 4. Análisis de pruebas de rendimiento — GET /booking

## Diseño
- **Herramienta:** k6 — script `performance/get-booking-load.js`.
- **Carga:** 10 VUs. Ramp-up de 30 s (0→10) y 2 min sostenidos a 10 VUs (duración total ≈ 2 min 30 s). *Decisión:* se interpretó "ramp-up 30 s" y "duración 2 min" como fases consecutivas; si tu evaluador espera 2 min totales, ajusta `stages`.
- **Think time:** 1 s por iteración (usuario realista). Con 10 VUs el techo teórico de throughput es ≈ 10 req/s; un valor cercano indica que el servicio responde rápido y no es el cuello de botella.
- **Warm-up:** `setup()` hace hasta 5 peticiones antes de medir, sin contaminar las métricas.
- **Umbrales (SLO propuestos):** errores < 1 %, P90 < 1.5 s, P95 < 2 s.

## Cómo ejecutarla
```bash
npm run perf:report
```
Salidas: `reports/performance/summary.json` y `reports/performance/report.html`.

## Resultados (COMPLETAR con tu ejecución real)
| Métrica | Valor | Umbral | Cumple |
|---|---|---|---|
| Tiempo promedio (`http_req_duration` avg) | ___ ms | — | |
| P90 | ___ ms | < 1500 ms | |
| P95 | ___ ms | < 2000 ms | |
| Throughput (`http_reqs`/s) | ___ req/s | ≈ 10 (techo teórico) | |
| % errores (`http_req_failed`) | ___ % | < 1 % | |
| Checks pasados | ___ % | > 99 % | |
| Máximo | ___ ms | — | |

**Comportamiento del servicio** (describe lo que viste en el gráfico del reporte HTML): ¿latencia estable durante la fase sostenida? ¿picos? ¿degradación al subir VUs? ¿errores 5xx/timeouts?

## Respuesta formal (adapta según tus números)
> **¿El endpoint soporta adecuadamente la carga definida?**
> *(Si cumple umbrales)* **Sí.** Con 10 VUs sostenidos, el servicio mantuvo un P95 de ___ ms y un P90 de ___ ms, con ___ % de errores y un throughput de ___ req/s, consistente con la carga ofrecida (10 VUs con 1 s de think time). La latencia se mantuvo estable durante la fase sostenida, sin tendencia a degradarse al alcanzar el máximo de usuarios, lo que indica margen frente a esta carga.
> *(Si NO cumple)* **No completamente.** El P95 fue de ___ ms (supera el umbral de 2 s) / se observó ___ % de errores, concentrados en ___. Esto sugiere ___ (p. ej. arranque en frío o límites del servicio compartido).
> **Salvedad:** el servicio es público, compartido y de capa gratuita; los resultados no son extrapolables a producción, y 10 VUs es una carga baja. Para concluir sobre capacidad se requerirían pruebas de estrés y resistencia en un ambiente dedicado.

## Guía de interpretación (para la sustentación)
- **P90/P95:** el 90 %/95 % de las peticiones fue más rápido que ese valor; revelan la "cola" que el promedio esconde.
- **Throughput:** peticiones por segundo; depende de latencia y think time (≈ VUs / (latencia + think time)).
- **Promedio vs. P95 muy distantes** ⇒ alta variabilidad (picos aislados, arranques en frío).
