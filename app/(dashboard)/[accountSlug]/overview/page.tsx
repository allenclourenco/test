import { getRequiredSession, requireAccountAccess } from "@/lib/auth/session";
import { KPICard } from "@/components/charts/KPICard";
import { BarChart2, DollarSign, MousePointer2, TrendingUp } from "lucide-react";

interface PageProps {
  params: Promise<{ accountSlug: string }>;
}

export default async function OverviewPage({ params }: PageProps) {
  const { accountSlug } = await params;
  const session = await getRequiredSession();
  const userType = session.user.userType;

  await requireAccountAccess(session.user.id, userType, accountSlug);

  // TODO: Replace with real queries from the database
  const kpis = [
    {
      title: "Gasto Total (Anúncios)",
      value: "R$ 0",
      icon: DollarSign,
      delta: undefined,
    },
    {
      title: "ROAS Geral",
      value: "0x",
      icon: TrendingUp,
      delta: undefined,
    },
    {
      title: "Cliques",
      value: "0",
      icon: MousePointer2,
      delta: undefined,
    },
    {
      title: "Impressões",
      value: "0",
      icon: BarChart2,
      delta: undefined,
    },
  ];

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold text-white">Visão Geral</h1>
        <p className="text-zinc-400 text-sm mt-1">
          Performance consolidada de todas as fontes
        </p>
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

      {/* Empty state for connections */}
      <div className="bg-zinc-900 border border-zinc-800 border-dashed rounded-xl p-12 text-center">
        <div className="w-12 h-12 bg-zinc-800 rounded-xl flex items-center justify-center mx-auto mb-4">
          <TrendingUp className="w-6 h-6 text-zinc-500" />
        </div>
        <h3 className="text-white font-medium mb-2">
          Nenhuma integração conectada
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
    </div>
  );
}
