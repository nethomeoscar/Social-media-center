import crypto from "node:crypto";

// PKCE (Proof Key for Code Exchange) es obligatorio para el OAuth 2.0
// de X y TikTok. Genera un "code_verifier" secreto y su hash
// ("code_challenge") que se manda en la URL de autorización.

function base64url(buffer) {
  return buffer
    .toString("base64")
    .replace(/\+/g, "-")
    .replace(/\//g, "_")
    .replace(/=+$/, "");
}

export function generateCodeVerifier() {
  return base64url(crypto.randomBytes(64));
}

export function generateCodeChallenge(verifier) {
  const hash = crypto.createHash("sha256").update(verifier).digest();
  return base64url(hash);
}

export function generateState() {
  return base64url(crypto.randomBytes(24));
}
