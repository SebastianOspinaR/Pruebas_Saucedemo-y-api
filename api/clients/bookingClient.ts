import { APIRequestContext, APIResponse } from '@playwright/test';
import { BookingPayload } from '../data/bookingData';

export interface Timed<T = APIResponse> {
  response: T;
  elapsedMs: number;
}

async function timed(call: () => Promise<APIResponse>): Promise<Timed> {
  const start = performance.now();
  const response = await call();
  return { response, elapsedMs: Math.round(performance.now() - start) };
}

/** Cliente delgado sobre Restful Booker: centraliza headers, auth y medición de tiempos. */
export class BookingClient {
  private readonly headers = { 'Content-Type': 'application/json', Accept: 'application/json' };

  constructor(private readonly request: APIRequestContext) {}

  async createToken(username = process.env.RB_USER ?? 'admin', password = process.env.RB_PASSWORD ?? 'password123') {
    return timed(() => this.request.post('/auth', { headers: this.headers, data: { username, password } }));
  }

  list(query: Record<string, string> = {}) {
    return timed(() => this.request.get('/booking', { headers: this.headers, params: query }));
  }

  create(payload: unknown) {
    return timed(() => this.request.post('/booking', { headers: this.headers, data: payload }));
  }

  get(id: number | string) {
    return timed(() => this.request.get(`/booking/${id}`, { headers: this.headers }));
  }

  update(id: number | string, payload: BookingPayload, token?: string) {
    return timed(() =>
      this.request.put(`/booking/${id}`, {
        headers: token ? { ...this.headers, Cookie: `token=${token}` } : this.headers,
        data: payload,
      }),
    );
  }

  delete(id: number | string, token?: string) {
    return timed(() =>
      this.request.delete(`/booking/${id}`, {
        headers: token ? { ...this.headers, Cookie: `token=${token}` } : this.headers,
      }),
    );
  }
}
