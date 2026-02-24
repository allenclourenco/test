import { NextResponse } from "next/server";
import { auth } from "@/lib/auth/config";
import crypto from "crypto";

const GOOGLE_SCOPES: Record<string, string[]> = {
  google_ads: [
    "https://www.googleapis.com/auth/adwords",
    "https://www.googleapis.com/auth/userinfo.email",
  ],
  google_analytics: [
    "https://www.googleapis.com/auth/analytics.readonly",
    "https://www.googleapis.com/auth/userinfo.email",
  ],
};

/**
 * Redirect user to Google OAuth consent screen.
 * Supports google_ads and google_analytics via `type` query param.
 */
export async function GET(req: Request) {
  const session = await auth();
  if (!session?.user?.id) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  const url = new URL(req.url);
  const accountSlug = url.searchParams.get("account");
  const type = url.searchParams.get("type") as string;

  if (!accountSlug || !type) {
    return NextResponse.json(
      { error: "Missing account or type parameter" },
      { status: 400 }
    );
  }

  const scopes = GOOGLE_SCOPES[type];
  if (!scopes) {
    return NextResponse.json({ error: "Unknown integration type" }, { status: 400 });
  }

  const state = Buffer.from(
    JSON.stringify({
      accountSlug,
      userId: session.user.id,
      type,
      nonce: crypto.randomBytes(16).toString("hex"),
    })
  ).toString("base64url");

  const googleOAuthUrl = new URL("https://accounts.google.com/o/oauth2/v2/auth");
  googleOAuthUrl.searchParams.set("client_id", process.env.GOOGLE_CLIENT_ID!);
  googleOAuthUrl.searchParams.set(
    "redirect_uri",
    `${process.env.NEXT_PUBLIC_APP_URL}/api/integrations/google/callback`
  );
  googleOAuthUrl.searchParams.set("response_type", "code");
  googleOAuthUrl.searchParams.set("scope", scopes.join(" "));
  googleOAuthUrl.searchParams.set("state", state);
  googleOAuthUrl.searchParams.set("access_type", "offline"); // get refresh_token
  googleOAuthUrl.searchParams.set("prompt", "consent"); // always show consent to get refresh_token

  return NextResponse.redirect(googleOAuthUrl.toString());
}
