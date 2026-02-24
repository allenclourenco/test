import { Suspense } from "react";
import { getRequiredSession, requireAccountAccess } from "@/lib/auth/session";
import { KPICard } from "@/components/charts/KPICard";
import { FunnelChart } from "@/components/charts/FunnelChart";
import {
  DollarSign,
  ShoppingCart,
  Users,
  TrendingUp,
  RefreshCw,
  Package,
} from "lucide-react";
import { DateRangePicker } from "@/components/ui/DateRangePicker";
import { parseDateRange, getEcommerceMetrics } from "@/lib/metrics";
import { formatCurrency, formatNumber, formatPercent } from "@/lib/utils/format";

interface PageProps {
  params: Promise<{ accountSlug: string }>;
  searchParams: Promise<{ from?: string; to?: string }>;
}

export default async function EcommercePage({ params, searchParams }: PageProps) {
  const { accountSlug } = await params;
  const sp = await searchParams;
  const session = await getRequiredSession();
  const userType = session.user.userType;

  const { account } = await requireAccountAccess(session.user.id, userType, accountSlug);

  const range = parseDateRange(sp);
  const { kpis: d, funnel: f, hasData } = await getEcommerceMetrics(account.id, range);

  const kpis = [
    { title: "Receita Total", value: formatCurrency(d.revenue), icon: DollarSign },
    { title: "Pedidos", value: formatNumber(d.ordersCount), icon: ShoppingCart },
    { title: "Ticket Médio", value: formatCurrency(d.avgOrderValue), icon: TrendingUp },
    { title: "Novos Clientes", value: formatNumber(d.newCustomers), icon: Users },
    { title: "Clientes Recorrentes", value: formatNumber(d.returningCustomers), icon: RefreshCw },
    { title: "Taxa de Recompra", value: formatPercent(d.repurchaseRate), icon: RefreshCw },
    { title: "Taxa 1ª Compra", value: formatPercent(d.firstPurchaseRate), icon: Package },
    { title: "Sessões", value: formatNumber(d.sessions), icon: Users },
  ];

  const funnelSteps = [
    { label: "Sessões", value: f.sessions },
    { label: "Visualiz. produto", value: f.productViews },
    { label: "Adição ao carrinho", value: f.addToCart },
    { label: "Checkout iniciado", value: f.checkoutInitiated },
    { label: "Compras", value: f.purchases },
  ];

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center gap-4 justify-between">
        <div>
          <h1 className="text-2xl font-bold text-white">E-commerce</h1>
          <p className="text-zinc-400 text-sm mt-1">
            Métricas da loja · Google Analytics 4
          </p>
        </div>
        <Suspense fallback={null}>
          <DateRangePicker from={sp.from} to={sp.to} />
        </Suspense>
      </div>

      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
        {kpis.map((kpi) => (
          <KPICard
            key={kpi.title}
            title={kpi.title}
            value={kpi.value}
            icon={kpi.icon}
          />
        ))}
      </div>

      <div className="bg-zinc-900 border border-zinc-800 rounded-xl p-6">
        <h2 className="text-base font-semibold text-white mb-6">
          Funil de E-commerce
        </h2>
        <FunnelChart steps={funnelSteps} />
      </div>

      {!hasData && (
        <div className="bg-zinc-900 border border-zinc-800 border-dashed rounded-xl p-10 text-center">
          <h3 className="text-white font-medium mb-2">
            Conecte o Google Analytics 4
          </h3>
          <p className="text-zinc-400 text-sm mb-4 max-w-sm mx-auto">
            Conecte sua propriedade GA4 para ver o funil de e-commerce, retenção,
            produtos e dados demográficos.
          </p>
          <a
            href={`/${accountSlug}/settings/connections`}
            className="inline-flex items-center gap-2 bg-blue-600 hover:bg-blue-700 text-white text-sm font-medium px-4 py-2.5 rounded-lg transition-colors"
          >
            Conectar Google Analytics 4
          </a>
        </div>
      )}
    </div>
  );
}
