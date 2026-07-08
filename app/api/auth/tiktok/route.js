import { NextResponse } from "next/server";
import { getCredentials, savePkceState } from "@/lib/redis";
import { generateCodeVerifier, generateCodeChallenge, generateState } from "@/lib/pkce";
import { SCOPES } from "@/lib/platforms";

// Requiere una app en developers.tiktok.com con el producto "Login Kit"
// habilitado. Nota: los campos de analítica (vistas de perfil, alcance)
// requieren aprobación adicional de TikTok for Business; con Login Kit
// básico obtienes datos de perfil y estadísticas generales del usuario.

export async function GET(request) {
  const creds = await getCredentials("tiktok");
  if (!creds?.clientId) {
    return NextResponse.redirect(
      new URL("/settings?error=tiktok_missing_credentials", request.url)
    );
  }

  const verifier = generateCodeVerifier();
  const challenge = generateCodeChallenge(verifier);
  const state = generateState();
  await savePkceState(state, verifier);

  const redirectUri = `${process.env.NEXT_PUBLIC_APP_URL}/api/auth/tiktok/callback`;

  const authUrl = new URL("https://www.tiktok.com/v2/auth/authorize");
  authUrl.searchParams.set("client_key", creds.clientId);
  authUrl.searchParams.set("scope", SCOPES.tiktok);
  authUrl.searchParams.set("response_type", "code");
  authUrl.searchParams.set("redirect_uri", redirectUri);
  authUrl.searchParams.set("state", state);
  authUrl.searchParams.set("code_challenge", challenge);
  authUrl.searchParams.set("code_challenge_method", "S256");

  return NextResponse.redirect(authUrl.toString());
}
