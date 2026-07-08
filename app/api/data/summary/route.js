import { NextResponse } from "next/server";
import { getToken, redis } from "@/lib/redis";
import { recordSnapshot, getHistory } from "@/lib/history";
import { fetchInstagram, fetchFacebook, fetchTikTok, fetchX } from "@/lib/providers";
import { ORDER } from "@/lib/platforms";

export const dynamic = "force-dynamic"; // siempre trae datos frescos, sin cachear

const FETCHERS = {
  instagram: fetchInstagram,
  facebook: fetchFacebook,
  tiktok: fetchTikTok,
  x: fetchX,
};

async function buildPlatform(platform, periodDays) {
  if (platform === "linkedin") {
    return buildLinkedIn(periodDays);
  }

  const token = await getToken(platform);
  if (!token) {
    return { connected: false };
  }

  const fetcher = FETCHERS[platform];
  const raw = await fetcher(token);

  await recordSnapshot(platform, raw);
  const history = await getHistory(platform, periodDays);
  const trend = history.map((h, i) => ({ day: i + 1, valor: h.reach }));

  const deltaPct = computeDelta(trend);

  return {
    connected: true,
    reach: raw.reach ?? 0,
    impressions: raw.impressions ?? 0,
    profileViews: raw.profileViews ?? null,
    mentions: raw.mentions ?? 0,
    mentionsList: raw.mentionsList ?? [],
    searchAppearances: null,
    searchTerms: null,
    deltaPct,
    trend: trend.length ? trend : [{ day: 1, valor: raw.reach ?? 0 }],
    note: raw.note ?? null,
  };
}

async function buildLinkedIn(periodDays) {
  const token = await getToken("linkedin");
  const historyRaw = (await redis.lrange("linkedin:manual:history", 0, periodDays - 1)) || [];
  const history = historyRaw.map((h) => JSON.parse(h)).reverse();

  if (!token && history.length === 0) {
    return { connected: false };
  }

  const latest = history[history.length - 1] || { profileViews: 0, searchAppearances: 0 };
  const trend = history.map((h, i) => ({ day: i + 1, valor: h.profileViews }));
  const deltaPct = computeDelta(trend);

  return {
    connected: true,
    reach: latest.profileViews ?? 0,
    impressions: latest.profileViews ?? 0,
    profileViews: latest.profileViews ?? 0,
    mentions: 0,
    mentionsList: [],
    searchAppearances: latest.searchAppearances ?? 0,
    searchTerms: null,
    deltaPct,
    trend: trend.length ? trend : [{ day: 1, valor: 0 }],
    note: token
      ? null
      : "Conectaste tu identidad de LinkedIn, pero aún no has capturado tus números manuales en /settings.",
  };
}

function computeDelta(trend) {
  if (trend.length < 2) return 0;
  const mid = Math.floor(trend.length / 2);
  const firstHalf = trend.slice(0, mid).reduce((s, t) => s + t.valor, 0) / (mid || 1);
  const secondHalf = trend.slice(mid).reduce((s, t) => s + t.valor, 0) / (trend.length - mid || 1);
  if (firstHalf === 0) return 0;
  return Math.round(((secondHalf - firstHalf) / firstHalf) * 100);
}

export async function GET(request) {
  const { searchParams } = new URL(request.url);
  const periodDays = Number(searchParams.get("period")) || 30;

  const entries = await Promise.all(
    ORDER.map(async (platform) => [platform, await buildPlatform(platform, periodDays)])
  );

  const data = Object.fromEntries(entries);
  return NextResponse.json({ data, period: periodDays });
}
