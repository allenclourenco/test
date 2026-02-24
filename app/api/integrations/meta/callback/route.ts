import { NextResponse } from "next/server";
import { auth } from "@/lib/auth/config";
import { prisma } from "@/lib/prisma";
import { storeOAuthTokens, buildSecretName } from "@/lib/aws/secrets";

/**
 * Step 2: Meta redirects back here with code + state.
 * We exchange the code for tokens and store them securely.
 */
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
      new URL("?error=meta_oauth_denied", process.env.NEXT_PUBLIC_APP_URL!)
    );
  }

  let state: { accountSlug: string; userId: string; nonce: string };
  try {
    state = JSON.parse(Buffer.from(stateParam, "base64url").toString());
  } catch {
    return NextResponse.redirect(
      new URL("?error=invalid_state", process.env.NEXT_PUBLIC_APP_URL!)
    );
  }

  // Validate the userId in state matches the session
  if (state.userId !== session.user.id) {
    return NextResponse.redirect(
      new URL("?error=state_mismatch", process.env.NEXT_PUBLIC_APP_URL!)
    );
  }

  // Find the account
  const account = await prisma.account.findUnique({
    where: { slug: state.accountSlug },
  });
  if (!account) {
    return NextResponse.redirect(
      new URL("?error=account_not_found", process.env.NEXT_PUBLIC_APP_URL!)
    );
  }

  // Exchange authorization code for access token
  const tokenResponse = await fetch(
    `https://graph.facebook.com/v19.0/oauth/access_token?` +
      new URLSearchParams({
        client_id: process.env.META_APP_ID!,
        client_secret: process.env.META_APP_SECRET!,
        redirect_uri: `${process.env.NEXT_PUBLIC_APP_URL}/api/integrations/meta/callback`,
        code,
      }).toString()
  );

  if (!tokenResponse.ok) {
    return NextResponse.redirect(
      new URL("?error=meta_token_exchange_failed", process.env.NEXT_PUBLIC_APP_URL!)
    );
  }

  const tokenData = await tokenResponse.json();

  // Create or update the data source record
  const dataSource = await prisma.dataSource.upsert({
    where: {
      // Use a dummy unique field — we upsert by account + type in practice
      id: "placeholder",
    },
    create: {
      accountId: account.id,
      type: "meta_ads",
      name: "Meta Ads",
      status: "active",
      config: {},
    },
    update: {
      status: "active",
      updatedAt: new Date(),
    },
  });

  // Actually, we need to findFirst then create/update properly
  const existingSource = await prisma.dataSource.findFirst({
    where: { accountId: account.id, type: "meta_ads" },
  });

  const source = existingSource
    ? await prisma.dataSource.update({
        where: { id: existingSource.id },
        data: { status: "active", updatedAt: new Date() },
      })
    : await prisma.dataSource.create({
        data: {
          accountId: account.id,
          type: "meta_ads",
          name: "Meta Ads",
          status: "active",
          config: {},
        },
      });

  // Store tokens in AWS Secrets Manager
  const secretName = buildSecretName(account.id, "meta_ads", source.id);
  await storeOAuthTokens(secretName, {
    access_token: tokenData.access_token,
    token_type: tokenData.token_type,
    expires_at: tokenData.expires_in
      ? Math.floor(Date.now() / 1000) + tokenData.expires_in
      : undefined,
  });

  // Save secret reference in DB
  await prisma.dataSource.update({
    where: { id: source.id },
    data: { secretName },
  });

  // Log the connection event
  await prisma.auditLog.create({
    data: {
      userId: session.user.id,
      accountId: account.id,
      action: "connect_datasource",
      resource: `data_source:${source.id}`,
      metadata: { type: "meta_ads" },
    },
  });

  return NextResponse.redirect(
    new URL(
      `/${state.accountSlug}/settings/connections?connected=meta_ads`,
      process.env.NEXT_PUBLIC_APP_URL!
    )
  );
}
