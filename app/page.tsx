import { redirect } from "next/navigation";
import { getRequiredSession, getAccessibleAccounts } from "@/lib/auth/session";

export default async function RootPage() {
  const session = await getRequiredSession();
  const userType = session.user.userType;
  const accounts = await getAccessibleAccounts(session.user.id, userType);

  if (accounts.length > 0) {
    redirect(`/${accounts[0].slug}/overview`);
  }

  redirect("/onboarding");
}
