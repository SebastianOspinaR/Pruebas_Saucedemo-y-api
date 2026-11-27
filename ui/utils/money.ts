/** Convierte "$29.99" o "Item total: $39.98" a centavos (entero) para evitar errores de punto flotante. */
export function parseMoneyToCents(text: string): number {
  const match = text.match(/\$\s*(\d+(?:\.\d{1,2})?)/);
  if (!match) throw new Error(`No se pudo extraer un monto de: "${text}"`);
  return Math.round(parseFloat(match[1]) * 100);
}

export const centsToString = (cents: number): string => `$${(cents / 100).toFixed(2)}`;
