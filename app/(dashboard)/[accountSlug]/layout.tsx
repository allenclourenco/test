import { getRequiredSession, requireAccountAccess, getAccessibleAccounts } from "@/lib/auth/session";
import { Sidebar } from "@/components/layout/Sidebar";
import { Topbar } from "@/components/layout/Topbar";

interface AccountLayoutProps {
  children: React.ReactNode;
  params: Promise<{ accountSlug: string }>;
}

export default async function AccountLayout({
  children,
  params,
}: AccountLayoutProps) {
  const { accountSlug } = await params;
  const session = await getRequiredSession();
  const userType = session.user.userType;

  await requireAccountAccess(session.user.id, userType, accountSlug);

  const accounts = await getAccessibleAccounts(session.user.id, userType);

  return (
    <div className="flex h-screen bg-zinc-950 overflow-hidden">
      <Sidebar accountSlug={accountSlug} userType={userType} />

      <div className="flex flex-col flex-1 min-w-0">
        <Topbar
          userName={session.user.name ?? null}
          userImage={session.user.image ?? null}
          userType={userType}
          currentAccountSlug={accountSlug}
          accounts={accounts.map((a: { id: string; name: string; slug: string }) => ({
            id: a.id,
            name: a.name,
            slug: a.slug,
          }))}
        />

        <main className="flex-1 overflow-y-auto p-6 bg-zinc-950">
          {children}
        </main>
      </div>
    </div>
  );
}
