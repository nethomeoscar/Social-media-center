import { NextResponse } from "next/server";
import { getCredentials, saveToken, consumePkceState } from "@/lib/redis";

export async function GET(request) {
  const { searchParams, origin } = new URL(request.url);
  const code = searchParams.get("code");
  const state = searchParams.get("state");
  const errorParam = searchParams.get("error");

  if (errorParam) {
    return NextResponse.redirect(`${origin}/settings?error=tiktok_denied`);
  }

  const verifier = await consumePkceState(state);
  if (!code || !verifier) {
    return NextResponse.redirect(`${origin}/settings?error=tiktok_bad_state`);
  }

  const creds = await getCredentials("tiktok");
  const redirectUri = `${process.env.NEXT_PUBLIC_APP_URL}/api/auth/tiktok/callback`;

  try {
    const tokenRes = await fetch("https://open.tiktokapis.com/v2/oauth/token/", {
      method: "POST",
      headers: {
        "Content-Type": "application/x-www-form-urlencoded",
        "Cache-Control": "no-cache",
      },
      body: new URLSearchParams({
        client_key: creds.clientId,
        client_secret: creds.clientSecret,
        code,
        grant_type: "authorization_code",
        redirect_uri: redirectUri,
        code_verifier: verifier,
      }),
    });
    const tokenData = await tokenRes.json();

    if (!tokenData.access_token) {
      throw new Error(JSON.stringify(tokenData));
    }

    await saveToken("tiktok", {
      accessToken: tokenData.access_token,
      refreshToken: tokenData.refresh_token,
      openId: tokenData.open_id,
      expiresIn: tokenData.expires_in,
      connectedAt: new Date().toISOString(),
    });

    return NextResponse.redirect(`${origin}/settings?connected=tiktok`);
  } catch (err) {
    console.error("[tiktok callback]", err);
    return NextResponse.redirect(`${origin}/settings?error=tiktok_exchange_failed`);
  }
}
