"use client";

import {
  BarChart as ReBarChart,
  Bar,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  ResponsiveContainer,
  Legend,
} from "recharts";

interface BarChartProps {
  data: Array<Record<string, any>>;
  bars: Array<{
    key: string;
    label: string;
    color?: string;
  }>;
  xKey: string;
  yFormatter?: (value: number) => string;
  height?: number;
  stacked?: boolean;
  className?: string;
}

const DEFAULT_COLORS = [
  "#3b82f6",
  "#10b981",
  "#f59e0b",
  "#ec4899",
  "#8b5cf6",
];

export function BarChart({
  data,
  bars,
  xKey,
  yFormatter,
  height = 300,
  stacked = false,
  className,
}: BarChartProps) {
  return (
    <div className={className} style={{ height }}>
      <ResponsiveContainer width="100%" height="100%">
        <ReBarChart
          data={data}
          margin={{ top: 5, right: 5, left: 0, bottom: 5 }}
        >
          <CartesianGrid strokeDasharray="3 3" stroke="#27272a" />
          <XAxis
            dataKey={xKey}
            tick={{ fill: "#71717a", fontSize: 12 }}
            axisLine={{ stroke: "#3f3f46" }}
            tickLine={false}
          />
          <YAxis
            tick={{ fill: "#71717a", fontSize: 12 }}
            axisLine={false}
            tickLine={false}
            tickFormatter={yFormatter}
            width={70}
          />
          <Tooltip
            contentStyle={{
              backgroundColor: "#18181b",
              border: "1px solid #3f3f46",
              borderRadius: "8px",
              color: "#fff",
              fontSize: "12px",
            }}
            formatter={(value: unknown, name: unknown) => [
              yFormatter ? yFormatter(value as number) : (value as number),
              bars.find((b) => b.key === (name as string))?.label ?? (name as string),
            ]}
          />
          {bars.length > 1 && (
            <Legend
              formatter={(value) =>
                bars.find((b) => b.key === value)?.label ?? value
              }
              wrapperStyle={{ fontSize: 12, color: "#a1a1aa" }}
            />
          )}
          {bars.map((bar, i) => (
            <Bar
              key={bar.key}
              dataKey={bar.key}
              fill={bar.color ?? DEFAULT_COLORS[i % DEFAULT_COLORS.length]}
              radius={stacked ? [0, 0, 0, 0] : [4, 4, 0, 0]}
              stackId={stacked ? "stack" : undefined}
            />
          ))}
        </ReBarChart>
      </ResponsiveContainer>
    </div>
  );
}
