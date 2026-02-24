import { NextResponse } from "next/server";
import { auth } from "@/lib/auth/config";
import { prisma } from "@/lib/prisma";
import { storeOAuthTokens, buildSecretName } from "@/lib/aws/secrets";

const INTEGRATION_NAMES: Record<string, string> = {
  google_ads: "Google Ads",
  google_analytics: "Google Analytics 4",
};

export async function GET(req: Request) {
  const session = await auth();
  if (!session?.user?.id) {
    return NextResponse.redirect(
      new URL("/login", process.env.NEXT_PUBLIC_APP_URL!)
    );
  }

  const url = new URL(req.url);
  const code = url.searchParams.get("code");
  const stateParam = url.searchParams.get("state");
  const error = url.searchParams.get("error");

  if (error || !code || !stateParam) {
    return NextResponse.redirect(
      new URL("?error=google_oauth_denied", process.env.NEXT_PUBLIC_APP_URL!)
    );
  }

  let state: { accountSlug: string; userId: string; type: string; nonce: string };
  try {
    state = JSON.parse(Buffer.from(stateParam, "base64url").toString());
  } catch {
    return NextResponse.redirect(
      new URL("?error=invalid_state", process.env.NEXT_PUBLIC_APP_URL!)
    );
  }

  if (state.userId !== session.user.id) {
    return NextResponse.redirect(
      new URL("?error=state_mismatch", process.env.NEXT_PUBLIC_APP_URL!)
    );
  }

  const account = await prisma.account.findUnique({
    where: { slug: state.accountSlug },
  });
  if (!account) {
    return NextResponse.redirect(
      new URL("?error=account_not_found", process.env.NEXT_PUBLIC_APP_URL!)
    );
  }

  // Exchange code for tokens
  const tokenResponse = await fetch("https://oauth2.googleapis.com/token", {
    method: "POST",
    headers: { "Content-Type": "application/x-www-form-urlencoded" },
    body: new URLSearchParams({
      client_id: process.env.GOOGLE_CLIENT_ID!,
      client_secret: process.env.GOOGLE_CLIENT_SECRET!,
      redirect_uri: `${process.env.NEXT_PUBLIC_APP_URL}/api/integrations/google/callback`,
      grant_type: "authorization_code",
      code,
    }),
  });

  if (!tokenResponse.ok) {
    return NextResponse.redirect(
      new URL("?error=google_token_exchange_failed", process.env.NEXT_PUBLIC_APP_URL!)
    );
  }

  const tokenData = await tokenResponse.json();

  // Create or update data source
  const existingSource = await prisma.dataSource.findFirst({
    where: { accountId: account.id, type: state.type },
  });

  const source = existingSource
    ? await prisma.dataSource.update({
        where: { id: existingSource.id },
        data: { status: "active", updatedAt: new Date() },
      })
    : await prisma.dataSource.create({
        data: {
          accountId: account.id,
          type: state.type,
          name: INTEGRATION_NAMES[state.type] ?? state.type,
          status: "active",
          config: {},
        },
      });

  // Store tokens securely in AWS Secrets Manager
  const secretName = buildSecretName(account.id, state.type, source.id);
  await storeOAuthTokens(secretName, {
    access_token: tokenData.access_token,
    refresh_token: tokenData.refresh_token,
    expires_at: tokenData.expires_in
      ? Math.floor(Date.now() / 1000) + tokenData.expires_in
      : undefined,
    token_type: tokenData.token_type,
    scope: tokenData.scope,
  });

  await prisma.dataSource.update({
    where: { id: source.id },
    data: { secretName },
  });

  await prisma.auditLog.create({
    data: {
      userId: session.user.id,
      accountId: account.id,
      action: "connect_datasource",
      resource: `data_source:${source.id}`,
      metadata: { type: state.type },
    },
  });

  return NextResponse.redirect(
    new URL(
      `/${state.accountSlug}/settings/connections?connected=${state.type}`,
      process.env.NEXT_PUBLIC_APP_URL!
    )
  );
}
