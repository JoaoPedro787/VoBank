/**
 * Formata valores numéricos ou strings numéricas no padrão monetário brasileiro (BRL).
 * Ex.: 1234.5 -> "R$ 1.234,56"
 */
export function formatBRL(value: number | string | null | undefined): string {
  const num = typeof value === "number" ? value : Number(value ?? 0);
  const safe = Number.isFinite(num) ? num : 0;
  const isNegative = safe < 0;
  const abs = Math.abs(safe);
  const [intPart, decPart] = abs.toFixed(2).split(".");
  const withThousands = intPart.replace(/\B(?=(\d{3})+(?!\d))/g, ".");
  return `${isNegative ? "-R$ " : "R$ "}${withThousands},${decPart}`;
}
