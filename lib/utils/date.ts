import { subDays, subMonths, subYears, startOfMonth, endOfMonth, startOfWeek, endOfWeek, format } from "date-fns";
import { ptBR } from "date-fns/locale";

export type Granularity = "day" | "week" | "month";
export type Comparison = "none" | "mom" | "yoy" | "custom";

export interface DateRange {
  from: Date;
  to: Date;
}

export const PRESET_RANGES = {
  last7days: () => ({ from: subDays(new Date(), 7), to: new Date() }),
  last30days: () => ({ from: subDays(new Date(), 30), to: new Date() }),
  last90days: () => ({ from: subDays(new Date(), 90), to: new Date() }),
  thisMonth: () => ({
    from: startOfMonth(new Date()),
    to: endOfMonth(new Date()),
  }),
  lastMonth: () => {
    const last = subMonths(new Date(), 1);
    return { from: startOfMonth(last), to: endOfMonth(last) };
  },
} as const;

/**
 * Get the comparison period for MoM or YoY.
 */
export function getComparisonRange(
  range: DateRange,
  comparison: Comparison
): DateRange | null {
  if (comparison === "none" || comparison === "custom") return null;

  const diff = range.to.getTime() - range.from.getTime();

  if (comparison === "mom") {
    const prevTo = subMonths(range.to, 1);
    const prevFrom = new Date(prevTo.getTime() - diff);
    return { from: prevFrom, to: prevTo };
  }

  if (comparison === "yoy") {
    return {
      from: subYears(range.from, 1),
      to: subYears(range.to, 1),
    };
  }

  return null;
}

export function formatDate(date: Date): string {
  return format(date, "dd/MM/yyyy", { locale: ptBR });
}

export function formatDateISO(date: Date): string {
  return format(date, "yyyy-MM-dd");
}

export function formatMonthYear(date: Date): string {
  return format(date, "MMM yyyy", { locale: ptBR });
}
