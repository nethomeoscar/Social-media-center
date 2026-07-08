import { NextResponse } from "next/server";
import { getCredentials, savePkceState } from "@/lib/redis";
import { generateState } from "@/lib/pkce";
import { SCOPES } from "@/lib/platforms";

// Requiere una app en developer.linkedin.com con el producto
// "Sign In with LinkedIn using OpenID Connect" habilitado.
// Esto confirma tu identidad y trae tu foto/nombre, pero NO da acceso
// a "quién vio tu perfil" ni "apariciones en búsquedas": LinkedIn no
// expone esos datos a apps de terceros bajo ningún plan ni API.
// Esos dos números se capturan manualmente en /settings.

export async function GET(request) {
  const creds = await getCredentials("linkedin");
  if (!creds?.clientId) {
    return NextResponse.redirect(
      new URL("/settings?error=linkedin_missing_credentials", request.url)
    );
  }

  const state = generateState();
  await savePkceState(state, "n/a"); // LinkedIn OIDC no requiere PKCE, reusamos el storage para el "state"

  const redirectUri = `${process.env.NEXT_PUBLIC_APP_URL}/api/auth/linkedin/callback`;

  const authUrl = new URL("https://www.linkedin.com/oauth/v2/authorization");
  authUrl.searchParams.set("response_type", "code");
  authUrl.searchParams.set("client_id", creds.clientId);
  authUrl.searchParams.set("redirect_uri", redirectUri);
  authUrl.searchParams.set("scope", SCOPES.linkedin);
  authUrl.searchParams.set("state", state);

  return NextResponse.redirect(authUrl.toString());
}
