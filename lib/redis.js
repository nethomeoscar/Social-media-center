import { Redis } from "@upstash/redis";

// Upstash Redis funciona perfecto con funciones serverless de Vercel
// (a diferencia de un Redis tradicional, no mantiene una conexión abierta).
// Crea tu base gratis en https://console.upstash.com

if (!process.env.UPSTASH_REDIS_REST_URL || !process.env.UPSTASH_REDIS_REST_TOKEN) {
  console.warn(
    "[redis] Faltan UPSTASH_REDIS_REST_URL / UPSTASH_REDIS_REST_TOKEN. " +
    "El guardado de credenciales y tokens no funcionará hasta que las configures."
  );
}

export const redis = new Redis({
  url: process.env.UPSTASH_REDIS_REST_URL,
  token: process.env.UPSTASH_REDIS_REST_TOKEN,
});

// ---- Llaves usadas en Redis ----
// creds:{platform}        -> { clientId, clientSecret }            (credenciales de tu app)
// token:{platform}        -> { accessToken, refreshToken?, ... }   (tokens del usuario ya conectado)
// linkedin:manual         -> historial de números que ingresas a mano
// oauth:state:{state}     -> code_verifier temporal (PKCE), expira en 10 min

export async function saveCredentials(platform, data) {
  await redis.set(`creds:${platform}`, data);
}

export async function getCredentials(platform) {
  return redis.get(`creds:${platform}`);
}

export async function saveToken(platform, data) {
  await redis.set(`token:${platform}`, data);
}

export async function getToken(platform) {
  return redis.get(`token:${platform}`);
}

export async function deleteToken(platform) {
  await redis.del(`token:${platform}`);
}

export async function savePkceState(state, verifier) {
  // expira en 10 minutos, solo se usa durante el intercambio OAuth
  await redis.set(`oauth:state:${state}`, verifier, { ex: 600 });
}

export async function consumePkceState(state) {
  const verifier = await redis.get(`oauth:state:${state}`);
  if (verifier) await redis.del(`oauth:state:${state}`);
  return verifier;
}
