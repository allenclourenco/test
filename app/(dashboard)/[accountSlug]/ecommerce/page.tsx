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

interface PageProps {
  params: Promise<{ accountSlug: string }>;
}

export default async function EcommercePage({ params }: PageProps) {
  const { accountSlug } = await params;
  const session = await getRequiredSession();
  const userType = session.user.userType;

  await requireAccountAccess(session.user.id, userType, accountSlug);

  const kpis = [
    { title: "Receita Total", value: "R$ 0", icon: DollarSign },
    { title: "Pedidos", value: "0", icon: ShoppingCart },
    { title: "Ticket Médio", value: "R$ 0", icon: TrendingUp },
    { title: "Novos Clientes", value: "0", icon: Users },
    { title: "Clientes Recorrentes", value: "0", icon: RefreshCw },
    { title: "Taxa de Recompra", value: "0%", icon: RefreshCw },
    { title: "Taxa 1ª Compra", value: "0%", icon: Package },
    { title: "Sessões", value: "0", icon: Users },
  ];

  const funnelSteps = [
    { label: "Sessões", value: 0 },
    { label: "Visualiz. produto", value: 0 },
    { label: "Adição ao carrinho", value: 0 },
    { label: "Checkout iniciado", value: 0 },
    { label: "Compras", value: 0 },
  ];

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold text-white">E-commerce</h1>
        <p className="text-zinc-400 text-sm mt-1">
          Métricas da loja — via Google Analytics 4
        </p>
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
    </div>
  );
}
