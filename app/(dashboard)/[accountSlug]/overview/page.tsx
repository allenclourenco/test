import { Suspense } from "react";
import { getRequiredSession, requireAccountAccess } from "@/lib/auth/session";
import { KPICard } from "@/components/charts/KPICard";
import { DateRangePicker } from "@/components/ui/DateRangePicker";
import { BarChart2, DollarSign, MousePointer2, TrendingUp } from "lucide-react";
import {
  parseDateRange,
  previousPeriod,
  getOverviewKPIs,
} from "@/lib/metrics";
import { formatCurrency, formatNumber, formatROAS, formatDelta } from "@/lib/utils/format";

interface PageProps {
  params: Promise<{ accountSlug: string }>;
  searchParams: Promise<{ from?: string; to?: string }>;
}

export default async function OverviewPage({ params, searchParams }: PageProps) {
  const { accountSlug } = await params;
  const sp = await searchParams;
  const session = await getRequiredSession();
  const userType = session.user.userType;

  const { account } = await requireAccountAccess(session.user.id, userType, accountSlug);

  const range = parseDateRange(sp);
  const prev = previousPeriod(range);
  const data = await getOverviewKPIs(account.id, range, prev);

  const hasData = data.impressions > 0 || data.spend > 0;

  const spendDelta = formatDelta(data.spend, data.prevSpend);
  const roasDelta = formatDelta(data.roas, data.prevRoas);
  const clicksDelta = formatDelta(data.clicks, data.prevClicks);
  const impressionsDelta = formatDelta(data.impressions, data.prevImpressions);

  const kpis = [
    {
      title: "Gasto Total (Anúncios)",
      value: formatCurrency(data.spend),
      icon: DollarSign,
      delta: spendDelta.direction !== "flat" ? { label: spendDelta.label, direction: spendDelta.direction } : undefined,
    },
    {
      title: "ROAS Geral",
      value: formatROAS(data.roas),
      icon: TrendingUp,
      delta: roasDelta.direction !== "flat" ? { label: roasDelta.label, direction: roasDelta.direction } : undefined,
    },
    {
      title: "Cliques",
      value: formatNumber(data.clicks),
      icon: MousePointer2,
      delta: clicksDelta.direction !== "flat" ? { label: clicksDelta.label, direction: clicksDelta.direction } : undefined,
    },
    {
      title: "Impressões",
      value: formatNumber(data.impressions),
      icon: BarChart2,
      delta: impressionsDelta.direction !== "flat" ? { label: impressionsDelta.label, direction: impressionsDelta.direction } : undefined,
    },
  ];

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center gap-4 justify-between">
        <div>
          <h1 className="text-2xl font-bold text-white">Visão Geral</h1>
          <p className="text-zinc-400 text-sm mt-1">
            Performance consolidada vs. período anterior
          </p>
        </div>
        <Suspense fallback={null}>
          <DateRangePicker from={sp.from} to={sp.to} />
        </Suspense>
      </div>

      {/* KPI Grid */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        {kpis.map((kpi) => (
          <KPICard
            key={kpi.title}
            title={kpi.title}
            value={kpi.value}
            icon={kpi.icon}
            delta={kpi.delta}
          />
        ))}
      </div>

      {/* Empty state if no integrations have synced data yet */}
      {!hasData && (
        <div className="bg-zinc-900 border border-zinc-800 border-dashed rounded-xl p-12 text-center">
          <div className="w-12 h-12 bg-zinc-800 rounded-xl flex items-center justify-center mx-auto mb-4">
            <TrendingUp className="w-6 h-6 text-zinc-500" />
          </div>
          <h3 className="text-white font-medium mb-2">
            Nenhum dado disponível ainda
          </h3>
          <p className="text-zinc-400 text-sm mb-4 max-w-sm mx-auto">
            Conecte suas contas de anúncios para começar a visualizar seus dados
            de performance.
          </p>
          <a
            href={`/${accountSlug}/settings/connections`}
            className="inline-flex items-center gap-2 bg-blue-600 hover:bg-blue-700 text-white text-sm font-medium px-4 py-2.5 rounded-lg transition-colors"
          >
            Conectar integração
          </a>
        </div>
      )}
    </div>
  );
}
