import { Suspense } from "react";
import { getRequiredSession, requireAccountAccess } from "@/lib/auth/session";
import { KPICard } from "@/components/charts/KPICard";
import { FunnelChart } from "@/components/charts/FunnelChart";
import {
  DollarSign,
  MousePointer2,
  BarChart2,
  Users,
  TrendingUp,
  ShoppingCart,
} from "lucide-react";
import { DateRangePicker } from "@/components/ui/DateRangePicker";
import { parseDateRange, getAdsMetrics } from "@/lib/metrics";
import {
  formatCurrency,
  formatNumber,
  formatPercent,
  formatROAS,
} from "@/lib/utils/format";

interface PageProps {
  params: Promise<{ accountSlug: string }>;
  searchParams: Promise<{ from?: string; to?: string }>;
}

export default async function AdsPage({ params, searchParams }: PageProps) {
  const { accountSlug } = await params;
  const sp = await searchParams;
  const session = await getRequiredSession();
  const userType = session.user.userType;

  const { account } = await requireAccountAccess(session.user.id, userType, accountSlug);

  const range = parseDateRange(sp);
  const { kpis: d, funnel: f, hasData } = await getAdsMetrics(account.id, range);

  const kpis = [
    { title: "Gasto Total", value: formatCurrency(d.spend), icon: DollarSign },
    { title: "ROAS", value: formatROAS(d.roas), icon: TrendingUp },
    { title: "Impressões", value: formatNumber(d.impressions), icon: BarChart2 },
    { title: "Alcance", value: formatNumber(d.reach), icon: Users },
    { title: "Cliques", value: formatNumber(d.clicks), icon: MousePointer2 },
    { title: "CTR", value: formatPercent(d.ctr), icon: MousePointer2 },
    {
      title: "CPC Médio",
      value: formatCurrency(d.cpc),
      icon: DollarSign,
      deltaPositiveIsGood: false,
    },
    { title: "Conversões", value: formatNumber(d.conversions), icon: ShoppingCart },
  ];

  const funnelSteps = [
    { label: "Impressões", value: f.impressions },
    { label: "Cliques", value: f.clicks },
    { label: "Visitas à página", value: f.landingPageViews },
    { label: "Visualiz. produto", value: f.productViews },
    { label: "Adição ao carrinho", value: f.addToCart },
    { label: "Checkout iniciado", value: f.checkoutInitiated },
    { label: "Info de pagamento", value: f.paymentInfoAdded },
    { label: "Compras", value: f.purchases },
  ];

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center gap-4 justify-between">
        <div>
          <h1 className="text-2xl font-bold text-white">Anúncios</h1>
          <p className="text-zinc-400 text-sm mt-1">
            Performance de campanhas · Meta Ads, Google Ads
          </p>
        </div>
        <Suspense fallback={null}>
          <DateRangePicker from={sp.from} to={sp.to} />
        </Suspense>
      </div>

      {/* KPI Grid */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
        {kpis.map((kpi) => (
          <KPICard
            key={kpi.title}
            title={kpi.title}
            value={kpi.value}
            icon={kpi.icon}
            deltaPositiveIsGood={kpi.deltaPositiveIsGood ?? true}
          />
        ))}
      </div>

      {/* Funnel */}
      <div className="bg-zinc-900 border border-zinc-800 rounded-xl p-6">
        <h2 className="text-base font-semibold text-white mb-6">
          Funil de Conversão
        </h2>
        <FunnelChart steps={funnelSteps} />
      </div>

      {/* Empty state */}
      {!hasData && (
        <div className="bg-zinc-900 border border-zinc-800 border-dashed rounded-xl p-10 text-center">
          <h3 className="text-white font-medium mb-2">
            Conecte suas contas de anúncios
          </h3>
          <p className="text-zinc-400 text-sm mb-4 max-w-sm mx-auto">
            Conecte Meta Ads ou Google Ads para ver campanhas, adsets e criativos
            aqui.
          </p>
          <a
            href={`/${accountSlug}/settings/connections`}
            className="inline-flex items-center gap-2 bg-blue-600 hover:bg-blue-700 text-white text-sm font-medium px-4 py-2.5 rounded-lg transition-colors"
          >
            Conectar plataforma de anúncios
          </a>
        </div>
      )}
    </div>
  );
}
