import { NextResponse } from "next/server";
import { getCredentials, saveToken } from "@/lib/redis";

const GRAPH = "https://graph.facebook.com/v21.0";

export async function GET(request) {
  const { searchParams, origin } = new URL(request.url);
  const code = searchParams.get("code");
  const errorParam = searchParams.get("error");

  if (errorParam) {
    return NextResponse.redirect(`${origin}/settings?error=meta_denied`);
  }
  if (!code) {
    return NextResponse.redirect(`${origin}/settings?error=meta_no_code`);
  }

  const creds = await getCredentials("meta");
  const redirectUri = `${process.env.NEXT_PUBLIC_APP_URL}/api/auth/meta/callback`;

  try {
    // 1) Canjear el "code" por un token de corta duración
    const tokenUrl = new URL(`${GRAPH}/oauth/access_token`);
    tokenUrl.searchParams.set("client_id", creds.clientId);
    tokenUrl.searchParams.set("client_secret", creds.clientSecret);
    tokenUrl.searchParams.set("redirect_uri", redirectUri);
    tokenUrl.searchParams.set("code", code);

    const shortTokenRes = await fetch(tokenUrl.toString());
    const shortTokenData = await shortTokenRes.json();
    if (!shortTokenData.access_token) {
      throw new Error(JSON.stringify(shortTokenData));
    }

    // 2) Cambiarlo por un token de larga duración (~60 días, renovable)
    const longUrl = new URL(`${GRAPH}/oauth/access_token`);
    longUrl.searchParams.set("grant_type", "fb_exchange_token");
    longUrl.searchParams.set("client_id", creds.clientId);
    longUrl.searchParams.set("client_secret", creds.clientSecret);
    longUrl.searchParams.set("fb_exchange_token", shortTokenData.access_token);

    const longTokenRes = await fetch(longUrl.toString());
    const longTokenData = await longTokenRes.json();
    const userAccessToken = longTokenData.access_token || shortTokenData.access_token;

    // 3) Buscar las Páginas que administra este usuario, y por cada una
    //    revisar si tiene una cuenta de Instagram Business conectada.
    const pagesRes = await fetch(
      `${GRAPH}/me/accounts?fields=id,name,access_token,instagram_business_account&access_token=${userAccessToken}`
    );
    const pagesData = await pagesRes.json();
    const pages = pagesData.data || [];

    const pageWithIg = pages.find((p) => p.instagram_business_account) || pages[0];

    if (pageWithIg) {
      await saveToken("facebook", {
        pageId: pageWithIg.id,
        pageName: pageWithIg.name,
        pageAccessToken: pageWithIg.access_token,
        userAccessToken,
        connectedAt: new Date().toISOString(),
      });
    }

    if (pageWithIg?.instagram_business_account?.id) {
      await saveToken("instagram", {
        igUserId: pageWithIg.instagram_business_account.id,
        pageAccessToken: pageWithIg.access_token,
        connectedAt: new Date().toISOString(),
      });
    }

    if (!pageWithIg) {
      return NextResponse.redirect(
        `${origin}/settings?warning=meta_no_pages`
      );
    }

    return NextResponse.redirect(`${origin}/settings?connected=meta`);
  } catch (err) {
    console.error("[meta callback]", err);
    return NextResponse.redirect(`${origin}/settings?error=meta_exchange_failed`);
  }
}
