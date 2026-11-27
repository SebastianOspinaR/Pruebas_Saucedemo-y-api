/**
 * Prueba de carga: GET /booking (Restful Booker)
 * Perfil: ramp-up de 30 s hasta 10 VUs + 2 min sosteniendo 10 VUs.
 * Ejecutar desde la raíz del repo:  k6 run performance/get-booking-load.js
 */
import http from 'k6/http';
import { check, sleep } from 'k6';
import { textSummary } from 'https://jslib.k6.io/k6-summary/0.0.2/index.js';

const BASE_URL = __ENV.BASE_URL || 'https://restful-booker.herokuapp.com';
const HEADERS = { Accept: 'application/json' };

export const options = {
  scenarios: {
    get_booking_load: {
      executor: 'ramping-vus',
      startVUs: 0,
      stages: [
        { duration: '30s', target: 10 }, // ramp-up
        { duration: '2m', target: 10 },  // carga sostenida
      ],
      gracefulRampDown: '10s',
    },
  },
  thresholds: {
    http_req_failed: ['rate<0.01'],                       // < 1% de errores
    http_req_duration: ['p(90)<1500', 'p(95)<2000'],      // SLO de latencia
    checks: ['rate>0.99'],
  },
  summaryTrendStats: ['avg', 'min', 'med', 'max', 'p(90)', 'p(95)', 'p(99)'],
};

// Warm-up: despierta el servidor (Heroku) antes de medir; no cuenta en las métricas del escenario.
export function setup() {
  for (let i = 1; i <= 5; i++) {
    const res = http.get(`${BASE_URL}/booking`, { headers: HEADERS, tags: { name: 'warmup' } });
    if (res.status === 200) {
      console.log(`warm-up OK en el intento ${i}`);
      return;
    }
    sleep(2);
  }
  console.warn('warm-up no confirmado tras 5 intentos');
}

export default function () {
  const res = http.get(`${BASE_URL}/booking`, { headers: HEADERS, tags: { name: 'GET /booking' } });

  check(res, {
    'status es 200': (r) => r.status === 200,
    'respuesta es un arreglo': (r) => {
      try { return Array.isArray(r.json()); } catch (e) { return false; }
    },
    'items con bookingid': (r) => {
      try { const b = r.json(); return b.length === 0 || typeof b[0].bookingid === 'number'; } catch (e) { return false; }
    },
  });

  sleep(1); // think time: simula un usuario real (afecta el throughput; ver análisis)
}

export function handleSummary(data) {
  return {
    'reports/performance/summary.json': JSON.stringify(data, null, 2),
    stdout: textSummary(data, { indent: ' ', enableColors: false }),
  };
}
