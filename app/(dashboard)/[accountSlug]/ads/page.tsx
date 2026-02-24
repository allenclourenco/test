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

interface PageProps {
  params: Promise<{ accountSlug: string }>;
}

export default async function AdsPage({ params }: PageProps) {
  const { accountSlug } = await params;
  const session = await getRequiredSession();
  const userType = session.user.userType;

  await requireAccountAccess(session.user.id, userType, accountSlug);

  // TODO: fetch real data from ad_campaign_metrics
  const kpis = [
    { title: "Gasto Total", value: "R$ 0", icon: DollarSign },
    { title: "ROAS", value: "0x", icon: TrendingUp },
    { title: "Impressões", value: "0", icon: BarChart2 },
    { title: "Alcance", value: "0", icon: Users },
    { title: "Cliques", value: "0", icon: MousePointer2 },
    { title: "CTR", value: "0%", icon: MousePointer2 },
    { title: "CPC Médio", value: "R$ 0", icon: DollarSign, deltaPositiveIsGood: false },
    { title: "Conversões", value: "0", icon: ShoppingCart },
  ];

  const funnelSteps = [
    { label: "Impressões", value: 0 },
    { label: "Cliques", value: 0 },
    { label: "Visitas à página", value: 0 },
    { label: "Visualiz. produto", value: 0 },
    { label: "Adição ao carrinho", value: 0 },
    { label: "Checkout iniciado", value: 0 },
    { label: "Info de pagamento", value: 0 },
    { label: "Compras", value: 0 },
  ];

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold text-white">Anúncios</h1>
        <p className="text-zinc-400 text-sm mt-1">
          Performance de campanhas — Meta Ads, Google Ads
        </p>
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
    </div>
  );
}
