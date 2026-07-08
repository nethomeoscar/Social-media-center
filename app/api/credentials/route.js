import { NextResponse } from "next/server";
import { saveCredentials, getCredentials } from "@/lib/redis";

const VALID_PLATFORMS = ["meta", "tiktok", "x", "linkedin"];

// GET /api/credentials -> qué plataformas ya tienen credenciales guardadas
// (nunca devolvemos el secreto de vuelta al navegador, solo si existe o no)
export async function GET() {
  const status = {};
  for (const platform of VALID_PLATFORMS) {
    const creds = await getCredentials(platform);
    status[platform] = Boolean(creds?.clientId && creds?.clientSecret);
  }
  return NextResponse.json(status);
}

// POST /api/credentials  { platform, clientId, clientSecret }
export async function POST(request) {
  const { platform, clientId, clientSecret } = await request.json();

  if (!VALID_PLATFORMS.includes(platform)) {
    return NextResponse.json({ error: "Plataforma inválida." }, { status: 400 });
  }
  if (!clientId || !clientSecret) {
    return NextResponse.json(
      { error: "Faltan clientId o clientSecret." },
      { status: 400 }
    );
  }

  await saveCredentials(platform, { clientId, clientSecret });
  return NextResponse.json({ ok: true });
}
