import { getRequiredSession, requireAccountAccess } from "@/lib/auth/session";
import { prisma } from "@/lib/prisma";
import { ConnectButton } from "@/components/integrations/ConnectButton";

interface PageProps {
  params: Promise<{ accountSlug: string }>;
}

const INTEGRATIONS = [
  {
    type: "meta_ads",
    name: "Meta Ads",
    description: "Facebook & Instagram Ads — campanhas, adsets, criativos",
    logo: "/logos/meta.svg",
    color: "#1877f2",
  },
  {
    type: "google_ads",
    name: "Google Ads",
    description: "Search, Display, Shopping, YouTube",
    logo: "/logos/google-ads.svg",
    color: "#fbbc04",
  },
  {
    type: "google_analytics",
    name: "Google Analytics 4",
    description: "Sessões, funil de e-commerce, produtos, geo, demográfico",
    logo: "/logos/ga4.svg",
    color: "#ff6d00",
  },
] as const;

export default async function ConnectionsPage({ params }: PageProps) {
  const { accountSlug } = await params;
  const session = await getRequiredSession();
  const userType = session.user.userType;

  const { account } = await requireAccountAccess(
    session.user.id,
    userType,
    accountSlug
  );

  const connectedSources = await prisma.dataSource.findMany({
    where: { accountId: account.id, status: { not: "disconnected" } },
    select: { type: true, name: true, status: true, lastSyncedAt: true },
  });

  type ConnectedSource = (typeof connectedSources)[number];
  const connectedTypes = new Set(connectedSources.map((s: ConnectedSource) => s.type));

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold text-white">Integrações</h1>
        <p className="text-zinc-400 text-sm mt-1">
          Conecte suas plataformas de anúncios e analytics
        </p>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-4">
        {INTEGRATIONS.map((integration) => {
          const connected = connectedTypes.has(integration.type);
          const source = connectedSources.find(
            (s: ConnectedSource) => s.type === integration.type
          );

          return (
            <div
              key={integration.type}
              className="bg-zinc-900 border border-zinc-800 rounded-xl p-5"
            >
              <div className="flex items-center gap-3 mb-3">
                <div
                  className="w-10 h-10 rounded-lg flex items-center justify-center text-white font-bold text-sm"
                  style={{ backgroundColor: integration.color + "20", color: integration.color }}
                >
                  {integration.name.charAt(0)}
                </div>
                <div>
                  <p className="font-medium text-white text-sm">
                    {integration.name}
                  </p>
                  {connected && (
                    <span className="text-xs text-emerald-400">
                      Conectado
                      {source?.lastSyncedAt
                        ? ` · Último sync: ${new Date(source.lastSyncedAt).toLocaleDateString("pt-BR")}`
                        : ""}
                    </span>
                  )}
                </div>
              </div>

              <p className="text-zinc-400 text-xs mb-4 leading-relaxed">
                {integration.description}
              </p>

              <ConnectButton
                integrationType={integration.type}
                accountSlug={accountSlug}
                connected={connected}
              />
            </div>
          );
        })}
      </div>
    </div>
  );
}
