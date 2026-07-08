import { SignJWT, jwtVerify } from "jose";

// Este dashboard muestra datos privados tuyos (alcance, menciones, etc.),
// así que lo protegemos con una sola contraseña (DASHBOARD_PASSWORD).
// No es un sistema multiusuario — es tu panel personal.

const COOKIE_NAME = "socialorbit_session";
const encoder = new TextEncoder();

function getSecret() {
  const secret = process.env.SESSION_SECRET;
  if (!secret) {
    throw new Error("Falta la variable de entorno SESSION_SECRET.");
  }
  return encoder.encode(secret);
}

export async function createSessionToken() {
  return new SignJWT({ ok: true })
    .setProtectedHeader({ alg: "HS256" })
    .setIssuedAt()
    .setExpirationTime("30d")
    .sign(getSecret());
}

export async function verifySessionToken(token) {
  try {
    await jwtVerify(token, getSecret());
    return true;
  } catch {
    return false;
  }
}

export const SESSION_COOKIE_NAME = COOKIE_NAME;
