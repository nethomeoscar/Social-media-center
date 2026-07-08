import { NextResponse } from "next/server";
import { getCredentials, saveToken, consumePkceState } from "@/lib/redis";

export async function GET(request) {
  const { searchParams, origin } = new URL(request.url);
  const code = searchParams.get("code");
  const state = searchParams.get("state");
  const errorParam = searchParams.get("error");

  if (errorParam) {
    return NextResponse.redirect(`${origin}/settings?error=x_denied`);
  }

  const verifier = await consumePkceState(state);
  if (!code || !verifier) {
    return NextResponse.redirect(`${origin}/settings?error=x_bad_state`);
  }

  const creds = await getCredentials("x");
  const redirectUri = `${process.env.NEXT_PUBLIC_APP_URL}/api/auth/x/callback`;
  const basicAuth = Buffer.from(`${creds.clientId}:${creds.clientSecret}`).toString("base64");

  try {
    const tokenRes = await fetch("https://api.twitter.com/2/oauth2/token", {
      method: "POST",
      headers: {
        "Content-Type": "application/x-www-form-urlencoded",
        Authorization: `Basic ${basicAuth}`,
      },
      body: new URLSearchParams({
        code,
        grant_type: "authorization_code",
        client_id: creds.clientId,
        redirect_uri: redirectUri,
        code_verifier: verifier,
      }),
    });
    const tokenData = await tokenRes.json();

    if (!tokenData.access_token) {
      throw new Error(JSON.stringify(tokenData));
    }

    await saveToken("x", {
      accessToken: tokenData.access_token,
      refreshToken: tokenData.refresh_token,
      expiresIn: tokenData.expires_in,
      connectedAt: new Date().toISOString(),
    });

    return NextResponse.redirect(`${origin}/settings?connected=x`);
  } catch (err) {
    console.error("[x callback]", err);
    return NextResponse.redirect(`${origin}/settings?error=x_exchange_failed`);
  }
}
