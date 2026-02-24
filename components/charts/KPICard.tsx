import { cn } from "@/lib/utils/cn";
import { TrendingUp, TrendingDown, Minus } from "lucide-react";
import type { LucideIcon } from "lucide-react";

interface KPICardProps {
  title: string;
  value: string;
  delta?: {
    label: string;
    direction: "up" | "down" | "flat";
  };
  deltaPositiveIsGood?: boolean; // false for metrics like CPC where lower is better
  subtitle?: string;
  icon?: LucideIcon;
  className?: string;
}

export function KPICard({
  title,
  value,
  delta,
  deltaPositiveIsGood = true,
  subtitle,
  icon: Icon,
  className,
}: KPICardProps) {
  const isPositive = delta?.direction === "up";
  const isNegative = delta?.direction === "down";
  const isGood = deltaPositiveIsGood ? isPositive : isNegative;
  const isBad = deltaPositiveIsGood ? isNegative : isPositive;

  return (
    <div
      className={cn(
        "bg-zinc-900 border border-zinc-800 rounded-xl p-5 hover:border-zinc-700 transition-colors",
        className
      )}
    >
      <div className="flex items-start justify-between mb-3">
        <p className="text-sm text-zinc-400">{title}</p>
        {Icon && (
          <div className="p-1.5 rounded-lg bg-zinc-800">
            <Icon className="w-4 h-4 text-zinc-400" />
          </div>
        )}
      </div>

      <p className="text-2xl font-bold text-white mb-1">{value}</p>

      {subtitle && <p className="text-xs text-zinc-500">{subtitle}</p>}

      {delta && (
        <div
          className={cn(
            "flex items-center gap-1 mt-2 text-xs font-medium",
            isGood && "text-emerald-400",
            isBad && "text-red-400",
            !isGood && !isBad && "text-zinc-500"
          )}
        >
          {isPositive && <TrendingUp className="w-3.5 h-3.5" />}
          {isNegative && <TrendingDown className="w-3.5 h-3.5" />}
          {delta.direction === "flat" && <Minus className="w-3.5 h-3.5" />}
          <span>{delta.label} vs período anterior</span>
        </div>
      )}
    </div>
  );
}
