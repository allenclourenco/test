/**
 * Number and currency formatting utilities
 */

export function formatCurrency(value: number, currency = "BRL"): string {
  return new Intl.NumberFormat("pt-BR", {
    style: "currency",
    currency,
    minimumFractionDigits: 2,
  }).format(value);
}

export function formatNumber(value: number): string {
  if (value >= 1_000_000) {
    return `${(value / 1_000_000).toFixed(1)}M`;
  }
  if (value >= 1_000) {
    return `${(value / 1_000).toFixed(1)}K`;
  }
  return new Intl.NumberFormat("pt-BR").format(value);
}

export function formatPercent(value: number, decimals = 2): string {
  return `${(value * 100).toFixed(decimals)}%`;
}

export function formatROAS(value: number): string {
  return `${value.toFixed(2)}x`;
}

export function formatCPC(value: number): string {
  return formatCurrency(value);
}

/** Delta for MoM / YoY comparisons */
export function formatDelta(current: number, previous: number): {
  value: number;
  label: string;
  direction: "up" | "down" | "flat";
} {
  if (previous === 0) {
    return { value: 0, label: "N/A", direction: "flat" };
  }
  const delta = ((current - previous) / Math.abs(previous)) * 100;
  return {
    value: delta,
    label: `${delta >= 0 ? "+" : ""}${delta.toFixed(1)}%`,
    direction: delta > 0.1 ? "up" : delta < -0.1 ? "down" : "flat",
  };
}
