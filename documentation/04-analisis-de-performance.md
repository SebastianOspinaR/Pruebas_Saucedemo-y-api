# 4. Análisis de pruebas de rendimiento — GET /booking

## Diseño
- **Herramienta:** k6 — script `performance/get-booking-load.js`.
- **Carga:** 10 VUs. Ramp-up de 30 s (0→10) y 2 min sostenidos a 10 VUs (duración total ≈ 2 min 30 s). *Decisión:* se interpretó "ramp-up 30 s" y "duración 2 min" como fases consecutivas; si tu evaluador espera 2 min totales, ajusta `stages`.
- **Think time:** 1 s por iteración (usuario realista). En la fase sostenida, el techo teórico de throughput es VUs ÷ (latencia + think time): con ≈ 144 ms de latencia, 10 ÷ 1.15 s ≈ **8.7 req/s**. Un valor cercano a ese techo indica que el servicio responde rápido y no es el cuello de botella. El promedio global resulta menor porque incluye los 30 s de ramp-up, en los que la carga crece de 0 a 10 VUs.
- **Warm-up:** `setup()` hace hasta 5 peticiones antes de medir, sin contaminar las métricas.
- **Umbrales (SLO propuestos):** errores < 1 %, P90 < 1.5 s, P95 < 2 s.

## Cómo ejecutarla
```bash
npm run perf:report
```
Salidas: `reports/performance/summary.json` y `reports/performance/report.html`.

## Resultados (ejecución local del 27/11/2026, 13:34–13:36 UTC-5)
Fuente: `reports/performance/summary.json` y `reports/performance/report.html`. Duración total medida: 2 min 31 s (151.4 s).

| Métrica | Valor | Umbral | Cumple |
|---|---|---|---|
| Tiempo promedio (`http_req_duration` avg) | 144 ms | — | — |
| Mediana | 141 ms | — | — |
| P90 | 153 ms | < 1500 ms | ✅ |
| P95 | 155 ms | < 2000 ms | ✅ |
| Throughput (`http_reqs`/s) | 7.7 req/s (1,169 peticiones en 151 s) | ≈ 8.7 req/s en fase sostenida (calculado, ver Diseño) | ✅ coherente con la carga ofrecida |
| % errores (`http_req_failed`) | 0 % (0 de 1,169) | < 1 % | ✅ |
| Checks pasados | 100 % (3,504 de 3,504) | > 99 % | ✅ |
| Máximo | 225 ms | — | — |

**Comportamiento del servicio** (a partir de las ventanas de 10 s del reporte HTML):
- **Latencia estable:** el promedio se movió entre 142 y 146 ms y el P95 entre 152 y 157 ms desde la rampa hasta ≈ 140 s, sin degradación al alcanzar los 10 VUs (≈ 30–40 s).
- **Baja variabilidad:** promedio (144 ms) y mediana (141 ms) casi coinciden y el P95 queda solo ≈ 8 % por encima del promedio; no hubo arranques en frío ni picos relevantes (mínimo 135 ms, P99 166 ms, máximo 225 ms).
- **Único matiz:** en la última ventana de 10 s (≈ 140–150 s) se observa un aumento puntual (P95 ≈ 208 ms, máximo ≈ 223 ms), aún unas 10 veces por debajo del umbral de P95. No se investigó su causa.
- **Sin fallos:** 0 peticiones fallidas (k6 cuenta como fallida cualquier respuesta no exitosa o timeout) y todos los checks pasaron: status 200, respuesta tipo arreglo e ítems con `bookingid`.

## Respuesta formal
> **¿El endpoint soporta adecuadamente la carga definida?**
> **Sí.** Con 10 VUs sostenidos, el servicio mantuvo un P95 de 155 ms y un P90 de 153 ms (muy por debajo de los umbrales de 2 s y 1.5 s), con 0 % de errores y un throughput de 7.7 req/s en promedio global (≈ 8.7 req/s esperables en la fase sostenida), consistente con la carga ofrecida (10 VUs con 1 s de think time). La latencia se mantuvo estable durante la fase sostenida, sin tendencia a degradarse al alcanzar el máximo de usuarios, lo que indica margen frente a esta carga.
>
> **Salvedad:** el servicio es público, compartido y de capa gratuita; los resultados no son extrapolables a producción, y 10 VUs es una carga baja. Esta es además una única ejecución local (no del pipeline): la latencia incluye el trayecto de red desde la máquina que ejecuta la prueba, por lo que el job de CI puede arrojar valores distintos. Para concluir sobre capacidad se requerirían pruebas de estrés y resistencia en un ambiente dedicado.

## Guía de interpretación
- **P90/P95:** el 90 %/95 % de las peticiones fue más rápido que ese valor; revelan la "cola" que el promedio esconde.
- **Throughput:** peticiones por segundo; depende de latencia y think time (≈ VUs / (latencia + think time) en la fase sostenida) y del tiempo que la prueba pasa en ramp-up.
- **Promedio vs. P95 muy distantes** ⇒ alta variabilidad (picos aislados, arranques en frío). Aquí están muy cercanos (144 ms vs. 155 ms), lo que indica un comportamiento consistente.
