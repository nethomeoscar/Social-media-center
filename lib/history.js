import { redis } from "./redis";

// Varias redes (TikTok y X en su nivel gratuito, por ejemplo) no dan series
// de tiempo históricas por API. Para poder graficar una tendencia real,
// esta app guarda una "foto" diaria de tus métricas cada vez que abres el
// dashboard, y con eso arma el histórico con el paso de los días.

function key(platform) {
  return `history:${platform}`;
}

export async function recordSnapshot(platform, metrics) {
  const k = key(platform);
  const today = new Date().toISOString().slice(0, 10);

  const [latestRaw] = (await redis.lrange(k, 0, 0)) || [];
  const latest = latestRaw ? JSON.parse(latestRaw) : null;

  const entry = { date: today, reach: metrics.reach ?? 0 };

  if (latest && latest.date === today) {
    await redis.lset(k, 0, JSON.stringify(entry));
  } else {
    await redis.lpush(k, JSON.stringify(entry));
    await redis.ltrim(k, 0, 89); // conserva ~90 días
  }
}

export async function getHistory(platform, days = 30) {
  const k = key(platform);
  const raw = (await redis.lrange(k, 0, days - 1)) || [];
  return raw.map((r) => JSON.parse(r)).reverse();
}
