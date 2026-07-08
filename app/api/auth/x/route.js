import { NextResponse } from "next/server";
import { getCredentials, savePkceState } from "@/lib/redis";
import { generateCodeVerifier, generateCodeChallenge, generateState } from "@/lib/pkce";
import { SCOPES } from "@/lib/platforms";

// Requiere una app en developer.x.com con OAuth 2.0 habilitado ("Confidential client").
// Nota importante: los endpoints de analítica (impresiones, visitas de perfil)
// requieren un nivel de acceso de pago de la X API. Con acceso gratuito/Basic
// solo obtendrás datos públicos del perfil (seguidores, tweets recientes).

export async function GET(request) {
  const creds = await getCredentials("x");
  if (!creds?.clientId) {
    return NextResponse.redirect(
      new URL("/settings?error=x_missing_credentials", request.url)
    );
  }

  const verifier = generateCodeVerifier();
  const challenge = generateCodeChallenge(verifier);
  const state = generateState();
  await savePkceState(state, verifier);

  const redirectUri = `${process.env.NEXT_PUBLIC_APP_URL}/api/auth/x/callback`;

  const authUrl = new URL("https://twitter.com/i/oauth2/authorize");
  authUrl.searchParams.set("response_type", "code");
  authUrl.searchParams.set("client_id", creds.clientId);
  authUrl.searchParams.set("redirect_uri", redirectUri);
  authUrl.searchParams.set("scope", SCOPES.x);
  authUrl.searchParams.set("state", state);
  authUrl.searchParams.set("code_challenge", challenge);
  authUrl.searchParams.set("code_challenge_method", "S256");

  return NextResponse.redirect(authUrl.toString());
}
