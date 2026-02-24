import { redirect } from "next/navigation";
import { getRequiredSession, getAccessibleAccounts } from "@/lib/auth/session";

export default async function DashboardLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  const session = await getRequiredSession();
  const accounts = await getAccessibleAccounts(
    session.user.id,
    session.user.userType
  );

  // Redirect to first available account if at root
  if (accounts.length === 0) {
    redirect("/onboarding");
  }

  return <>{children}</>;
}
