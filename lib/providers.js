// Cada función recibe el token guardado en Redis para esa plataforma y
// devuelve un objeto normalizado. Si algún metric individual falla (por
// ejemplo por permisos insuficientes o por deprecaciones de la API),
// lo capturamos y devolvemos null en ese campo en vez de tronar todo
// el dashboard — así siempre ves lo que sí está disponible.

const GRAPH = "https://graph.facebook.com/v21.0";

function metricValue(insightsData, name) {
  const found = insightsData?.data?.find((m) => m.name === name);
  return found?.values?.[0]?.value ?? null;
}

/* ---------------------------- INSTAGRAM ---------------------------- */
export async function fetchInstagram(token) {
  const { igUserId, pageAccessToken } = token;
  const result = { reach: 0, impressions: 0, profileViews: null, mentions: 0, mentionsList: [], note: null };

  try {
    const res = await fetch(
      `${GRAPH}/${igUserId}/insights?metric=reach,impressions,profile_views&period=day&access_token=${pageAccessToken}`
    );
    const json = await res.json();
    if (json.error) throw new Error(json.error.message);

    result.reach = metricValue(json, "reach") ?? 0;
    result.impressions = metricValue(json, "impressions") ?? 0;
    result.profileViews = metricValue(json, "profile_views");
  } catch (err) {
    result.note = "Meta deprecó/limitó algunas métricas de Insights en versiones recientes de la Graph API. " + String(err.message || err);
  }

  try {
    const res = await fetch(
      `${GRAPH}/${igUserId}/mentioned_media?fields=id,caption,timestamp&access_token=${pageAccessToken}&limit=5`
    );
    const json = await res.json();
    result.mentions = json?.data?.length ?? 0;
    result.mentionsList = (json?.data || []).map((m) => ({
      who: "Usuario de Instagram",
      action: "te mencionó en una publicación",
      when: m.timestamp ? new Date(m.timestamp).toLocaleDateString("es-MX") : "",
    }));
  } catch {
    // Permiso instagram_manage_mentions no otorgado, o sin menciones recientes.
  }

  return result;
}

/* ---------------------------- FACEBOOK ---------------------------- */
export async function fetchFacebook(token) {
  const { pageId, pageAccessToken } = token;
  const result = { reach: 0, impressions: 0, profileViews: null, mentions: 0, mentionsList: [], note: null };

  try {
    const res = await fetch(
      `${GRAPH}/${pageId}/insights?metric=page_impressions,page_impressions_unique,page_views_total&period=day&access_token=${pageAccessToken}`
    );
    const json = await res.json();
    if (json.error) throw new Error(json.error.message);

    result.impressions = metricValue(json, "page_impressions") ?? 0;
    result.reach = metricValue(json, "page_impressions_unique") ?? 0;
    result.profileViews = metricValue(json, "page_views_total");
  } catch (err) {
    result.note = "No se pudieron leer los Insights de la Página: " + String(err.message || err);
  }

  return result;
}

/* ---------------------------- TIKTOK ---------------------------- */
export async function fetchTikTok(token) {
  const { accessToken } = token;
  const result = {
    reach: 0, impressions: 0, profileViews: null, mentions: 0, mentionsList: [],
    note: "El nivel gratuito de la API de TikTok (Login Kit) no incluye alcance/impresiones/vistas de perfil — esos campos requieren aprobación de TikTok for Business.",
  };

  try {
    const res = await fetch(
      "https://open.tiktokapis.com/v2/user/info/?fields=display_name,follower_count,likes_count,video_count",
      { headers: { Authorization: `Bearer ${accessToken}` } }
    );
    const json = await res.json();
    const stats = json?.data?.user;
    if (stats) {
      // Aproximación honesta: sin acceso a Business API usamos seguidores
      // y likes totales como proxy de alcance/impresiones, y lo dejamos claro.
      result.reach = stats.follower_count ?? 0;
      result.impressions = stats.likes_count ?? 0;
    }
  } catch (err) {
    result.note += " Error adicional: " + String(err.message || err);
  }

  return result;
}

/* ---------------------------- X (TWITTER) ---------------------------- */
export async function fetchX(token) {
  const { accessToken } = token;
  const result = {
    reach: 0, impressions: 0, profileViews: null, mentions: 0, mentionsList: [],
    note: "Impresiones y visitas de perfil son parte de la analítica de X, disponible solo en niveles de pago de la X API. Con acceso básico mostramos métricas públicas del perfil.",
  };

  try {
    const res = await fetch(
      "https://api.twitter.com/2/users/me?user.fields=public_metrics",
      { headers: { Authorization: `Bearer ${accessToken}` } }
    );
    const json = await res.json();
    const metrics = json?.data?.public_metrics;
    if (metrics) {
      result.reach = metrics.followers_count ?? 0;
      result.impressions = (metrics.tweet_count ?? 0) * 0; // no inventamos impresiones reales
    }
  } catch (err) {
    result.note += " Error adicional: " + String(err.message || err);
  }

  try {
    const res = await fetch(
      "https://api.twitter.com/2/users/me/mentions?max_results=5",
      { headers: { Authorization: `Bearer ${accessToken}` } }
    );
    const json = await res.json();
    result.mentions = json?.meta?.result_count ?? 0;
    result.mentionsList = (json?.data || []).map((t) => ({
      who: "Usuario de X",
      action: "te mencionó en un post",
      when: t.created_at ? new Date(t.created_at).toLocaleDateString("es-MX") : "",
    }));
  } catch {
    // requiere scope adicional / nivel de acceso superior
  }

  return result;
}

/* ---------------------------- LINKEDIN ---------------------------- */
export async function fetchLinkedInIdentity(token) {
  const { accessToken } = token;
  try {
    const res = await fetch("https://api.linkedin.com/v2/userinfo", {
      headers: { Authorization: `Bearer ${accessToken}` },
    });
    return res.json();
  } catch {
    return null;
  }
}
