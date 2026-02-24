import { NextResponse } from "next/server";
import { auth } from "@/lib/auth/config";
import crypto from "crypto";

/**
 * Step 1: Redirect user to Meta OAuth consent screen.
 * We encode account context in the `state` parameter.
 */
export async function GET(req: Request) {
  const session = await auth();
  if (!session?.user?.id) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  const url = new URL(req.url);
  const accountSlug = url.searchParams.get("account");
  if (!accountSlug) {
    return NextResponse.json({ error: "Missing account parameter" }, { status: 400 });
  }

  // Generate a CSRF-safe state token
  const state = Buffer.from(
    JSON.stringify({
      accountSlug,
      userId: session.user.id,
      nonce: crypto.randomBytes(16).toString("hex"),
    })
  ).toString("base64url");

  const scopes = [
    "ads_read",
    "ads_management",
    "business_management",
    "pages_read_engagement",
  ].join(",");

  const metaOAuthUrl = new URL("https://www.facebook.com/v19.0/dialog/oauth");
  metaOAuthUrl.searchParams.set("client_id", process.env.META_APP_ID!);
  metaOAuthUrl.searchParams.set(
    "redirect_uri",
    `${process.env.NEXT_PUBLIC_APP_URL}/api/integrations/meta/callback`
  );
  metaOAuthUrl.searchParams.set("scope", scopes);
  metaOAuthUrl.searchParams.set("state", state);
  metaOAuthUrl.searchParams.set("response_type", "code");

  return NextResponse.redirect(metaOAuthUrl.toString());
}
