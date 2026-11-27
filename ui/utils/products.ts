export interface Product {
  index: number;
  name: string;
  priceCents: number;
}

export function pickCheapest(products: Product[]): Product {
  return products.reduce((min, p) => (p.priceCents < min.priceCents ? p : min));
}

export function pickMostExpensive(products: Product[]): Product {
  return products.reduce((max, p) => (p.priceCents > max.priceCents ? p : max));
}

export const isSortedAscending = (values: number[]): boolean =>
  values.every((v, i) => i === 0 || values[i - 1] <= v);

/** Elige `count` productos con precios distintos (para que "el de mayor precio" sea inequívoco). */
export function pickDistinctPriced(products: Product[], count: number): Product[] {
  const shuffled = [...products].sort(() => Math.random() - 0.5);
  const chosen: Product[] = [];
  for (const p of shuffled) {
    if (!chosen.some((c) => c.priceCents === p.priceCents)) chosen.push(p);
    if (chosen.length === count) return chosen;
  }
  throw new Error(`No hay ${count} productos con precios distintos`);
}
