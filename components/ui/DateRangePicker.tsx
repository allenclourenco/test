"use client";

import { useRouter, useSearchParams, usePathname } from "next/navigation";
import { Calendar } from "lucide-react";

const PRESETS = [
  { label: "7 dias", days: 7 },
  { label: "30 dias", days: 30 },
  { label: "90 dias", days: 90 },
] as const;

function toISO(d: Date): string {
  return d.toISOString().slice(0, 10);
}

function daysAgo(n: number): Date {
  const d = new Date();
  d.setDate(d.getDate() - (n - 1));
  d.setHours(0, 0, 0, 0);
  return d;
}

function today(): Date {
  const d = new Date();
  d.setHours(23, 59, 59, 999);
  return d;
}

interface DateRangePickerProps {
  from?: string;
  to?: string;
}

export function DateRangePicker({ from, to }: DateRangePickerProps) {
  const router = useRouter();
  const pathname = usePathname();
  const searchParams = useSearchParams();

  const activeFrom = from ?? toISO(daysAgo(30));
  const activeTo = to ?? toISO(today());

  function applyPreset(days: number) {
    const params = new URLSearchParams(searchParams.toString());
    params.set("from", toISO(daysAgo(days)));
    params.set("to", toISO(today()));
    router.push(`${pathname}?${params.toString()}`);
  }

  function isActive(days: number): boolean {
    const expected = toISO(daysAgo(days));
    return activeFrom === expected;
  }

  function formatDisplay(): string {
    try {
      const f = new Date(activeFrom + "T00:00:00");
      const t = new Date(activeTo + "T00:00:00");
      return `${f.toLocaleDateString("pt-BR")} – ${t.toLocaleDateString("pt-BR")}`;
    } catch {
      return "";
    }
  }

  return (
    <div className="flex items-center gap-2 flex-wrap">
      <div className="flex items-center gap-1 bg-zinc-900 border border-zinc-800 rounded-lg p-1">
        {PRESETS.map((p) => (
          <button
            key={p.days}
            onClick={() => applyPreset(p.days)}
            className={`px-3 py-1.5 rounded-md text-xs font-medium transition-colors ${
              isActive(p.days)
                ? "bg-zinc-700 text-white"
                : "text-zinc-400 hover:text-white"
            }`}
          >
            {p.label}
          </button>
        ))}
      </div>
      <div className="flex items-center gap-1.5 text-xs text-zinc-400 bg-zinc-900 border border-zinc-800 rounded-lg px-3 py-2">
        <Calendar className="w-3.5 h-3.5" />
        <span>{formatDisplay()}</span>
      </div>
    </div>
  );
}
