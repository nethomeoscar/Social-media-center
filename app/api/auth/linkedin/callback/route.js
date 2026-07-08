import { NextResponse } from "next/server";
import { getCredentials, saveToken, consumePkceState } from "@/lib/redis";

export async function GET(request) {
  const { searchParams, origin } = new URL(request.url);
  const code = searchParams.get("code");
  const state = searchParams.get("state");
  const errorParam = searchParams.get("error");

  if (errorParam) {
    return NextResponse.redirect(`${origin}/settings?error=linkedin_denied`);
  }

  const stateOk = await consumePkceState(state);
  if (!code || !stateOk) {
    return NextResponse.redirect(`${origin}/settings?error=linkedin_bad_state`);
  }

  const creds = await getCredentials("linkedin");
  const redirectUri = `${process.env.NEXT_PUBLIC_APP_URL}/api/auth/linkedin/callback`;

  try {
    const tokenRes = await fetch("https://www.linkedin.com/oauth/v2/accessToken", {
      method: "POST",
      headers: { "Content-Type": "application/x-www-form-urlencoded" },
      body: new URLSearchParams({
        grant_type: "authorization_code",
        code,
        redirect_uri: redirectUri,
        client_id: creds.clientId,
        client_secret: creds.clientSecret,
      }),
    });
    const tokenData = await tokenRes.json();

    if (!tokenData.access_token) {
      throw new Error(JSON.stringify(tokenData));
    }

    await saveToken("linkedin", {
      accessToken: tokenData.access_token,
      expiresIn: tokenData.expires_in,
      connectedAt: new Date().toISOString(),
    });

    return NextResponse.redirect(`${origin}/settings?connected=linkedin`);
  } catch (err) {
    console.error("[linkedin callback]", err);
    return NextResponse.redirect(`${origin}/settings?error=linkedin_exchange_failed`);
  }
}
