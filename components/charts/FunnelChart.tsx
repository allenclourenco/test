"use client";

import { formatNumber, formatPercent } from "@/lib/utils/format";

interface FunnelStep {
  label: string;
  value: number;
  color?: string;
}

interface FunnelChartProps {
  steps: FunnelStep[];
  className?: string;
}

const DEFAULT_COLORS = [
  "#3b82f6",
  "#60a5fa",
  "#93c5fd",
  "#bfdbfe",
  "#dbeafe",
  "#eff6ff",
];

export function FunnelChart({ steps, className }: FunnelChartProps) {
  const maxValue = steps[0]?.value ?? 1;

  return (
    <div className={className}>
      <div className="space-y-2">
        {steps.map((step, i) => {
          const pct = maxValue > 0 ? step.value / maxValue : 0;
          const conversionFromPrev =
            i > 0 && steps[i - 1].value > 0
              ? step.value / steps[i - 1].value
              : null;

          return (
            <div key={step.label} className="flex items-center gap-4">
              {/* Step label */}
              <div className="w-36 shrink-0">
                <p className="text-sm text-zinc-300 truncate">{step.label}</p>
                {conversionFromPrev !== null && (
                  <p className="text-xs text-zinc-500">
                    {formatPercent(conversionFromPrev)} da etapa anterior
                  </p>
                )}
              </div>

              {/* Bar */}
              <div className="flex-1 relative">
                <div className="h-8 bg-zinc-800 rounded-lg overflow-hidden">
                  <div
                    className="h-full rounded-lg transition-all duration-500"
                    style={{
                      width: `${pct * 100}%`,
                      backgroundColor:
                        step.color ??
                        DEFAULT_COLORS[i % DEFAULT_COLORS.length],
                    }}
                  />
                </div>
              </div>

              {/* Value */}
              <div className="w-24 text-right shrink-0">
                <p className="text-sm font-medium text-white">
                  {formatNumber(step.value)}
                </p>
                <p className="text-xs text-zinc-500">
                  {formatPercent(pct)} do total
                </p>
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
}
