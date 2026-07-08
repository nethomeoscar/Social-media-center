import { NextResponse } from "next/server";
import { redis } from "@/lib/redis";

// LinkedIn no expone "vistas de perfil" ni "apariciones en búsquedas"
// a aplicaciones de terceros vía API — solo las muestra dentro de su
// propio sitio/app. La forma honesta de tenerlas en tu dashboard es
// que tú las copies desde tu panel de LinkedIn cada cierto tiempo.
// Guardamos un historial con fecha para poder graficar la tendencia.

const KEY = "linkedin:manual:history";

export async function GET() {
  const history = (await redis.lrange(KEY, 0, 89)) || []; // últimas ~90 entradas
  return NextResponse.json({ history: history.map((h) => JSON.parse(h)).reverse() });
}

export async function POST(request) {
  const { profileViews, searchAppearances } = await request.json();

  if (
    typeof profileViews !== "number" ||
    typeof searchAppearances !== "number"
  ) {
    return NextResponse.json(
      { error: "profileViews y searchAppearances deben ser números." },
      { status: 400 }
    );
  }

  const entry = {
    date: new Date().toISOString(),
    profileViews,
    searchAppearances,
  };

  await redis.lpush(KEY, JSON.stringify(entry));
  await redis.ltrim(KEY, 0, 89);

  return NextResponse.json({ ok: true, entry });
}
