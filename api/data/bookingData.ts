export type BookingPayload = {
  firstname: string;
  lastname: string;
  totalprice: number;
  depositpaid: boolean;
  bookingdates: { checkin: string; checkout: string };
  additionalneeds?: string;
};

/** Genera datos únicos por ejecución (sufijo aleatorio) para que las pruebas no colisionen. */
export function buildBooking(overrides: Partial<BookingPayload> = {}): BookingPayload {
  const suffix = Math.random().toString(36).slice(2, 8);
  return {
    firstname: `QA${suffix}`,
    lastname: 'Tester',
    totalprice: 250,
    depositpaid: true,
    bookingdates: { checkin: '2026-12-01', checkout: '2026-12-10' },
    additionalneeds: 'Breakfast',
    ...overrides,
  };
}
