import { NextResponse } from "next/server";
import { getCredentials } from "@/lib/redis";
import { SCOPES } from "@/lib/platforms";

// Requiere: una app de Meta (developers.facebook.com) en modo "Business",
// con los productos "Facebook Login" e "Instagram Graph API" agregados,
// y tu cuenta de Instagram convertida a Business/Creator y vinculada
// a una Página de Facebook que administres.

export async function GET(request) {
  const creds = await getCredentials("meta");
  if (!creds?.clientId) {
    return NextResponse.redirect(
      new URL("/settings?error=meta_missing_credentials", request.url)
    );
  }

  const redirectUri = `${process.env.NEXT_PUBLIC_APP_URL}/api/auth/meta/callback`;

  const authUrl = new URL("https://www.facebook.com/v21.0/dialog/oauth");
  authUrl.searchParams.set("client_id", creds.clientId);
  authUrl.searchParams.set("redirect_uri", redirectUri);
  authUrl.searchParams.set("scope", SCOPES.meta);
  authUrl.searchParams.set("response_type", "code");

  return NextResponse.redirect(authUrl.toString());
}
