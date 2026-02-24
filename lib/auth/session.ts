import { auth } from "@/lib/auth/config";
import { prisma } from "@/lib/prisma";
import { redirect } from "next/navigation";
import { cache } from "react";

/**
 * Get the current session server-side. Redirects to /login if unauthenticated.
 */
type RequiredSession = {
  user: { id: string; email: string; name?: string | null; image?: string | null; userType: string };
};

export const getRequiredSession = cache(async (): Promise<RequiredSession> => {
  const session = await auth();
  if (!session?.user?.id) redirect("/login");
  return session as unknown as RequiredSession;
});

/**
 * Get the current user's membership for a given account slug.
 * Returns null if the user is not a member or account doesn't exist.
 */
export const getAccountMembership = cache(
  async (userId: string, accountSlug: string) => {
    const membership = await prisma.accountMember.findFirst({
      where: {
        userId,
        acceptedAt: { not: null },
        account: { slug: accountSlug },
      },
      include: {
        account: true,
      },
    });
    return membership;
  }
);

/**
 * Validate access to a specific account. Redirects to /403 if unauthorized.
 * Internal users bypass membership checks.
 */
export async function requireAccountAccess(
  userId: string,
  userType: string,
  accountSlug: string
) {
  // Internal users can access all accounts
  if (userType === "internal") {
    const account = await prisma.account.findUnique({
      where: { slug: accountSlug },
    });
    if (!account) redirect("/404");
    return { account, role: null, permissions: {} };
  }

  const membership = await getAccountMembership(userId, accountSlug);
  if (!membership) redirect("/403");

  const safeMembership = membership!;
  return {
    account: safeMembership.account,
    role: safeMembership.role as string,
    permissions: safeMembership.permissions as Record<string, boolean>,
  };
}

/**
 * Get all accounts accessible by a user.
 * Internal users see all accounts.
 * Client users see only their own accounts.
 */
export async function getAccessibleAccounts(userId: string, userType: string) {
  if (userType === "internal") {
    return prisma.account.findMany({ orderBy: { name: "asc" } });
  }

  const memberships = await prisma.accountMember.findMany({
    where: { userId, acceptedAt: { not: null } },
    include: { account: true },
    orderBy: { account: { name: "asc" } },
  });

  return memberships.map((m: (typeof memberships)[number]) => m.account);
}
