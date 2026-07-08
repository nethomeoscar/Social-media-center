// Metadatos compartidos entre el backend (rutas /api) y el frontend.
// No incluye componentes de React a propósito, para poder importarse
// también desde rutas de servidor.

export const ORDER = ["instagram", "facebook", "tiktok", "x", "linkedin"];

export const PLATFORM_META = {
  instagram: {
    name: "Instagram",
    accent: "#E1306C",
    accentSoft: "rgba(225,48,108,0.10)",
    authRoute: "/api/auth/meta", // Instagram y Facebook comparten el login de Meta
    needsManualEntry: false,
  },
  facebook: {
    name: "Facebook",
    accent: "#1877F2",
    accentSoft: "rgba(24,119,242,0.10)",
    authRoute: "/api/auth/meta",
    needsManualEntry: false,
  },
  tiktok: {
    name: "TikTok",
    accent: "#00C2B8",
    accentSoft: "rgba(0,194,184,0.12)",
    authRoute: "/api/auth/tiktok",
    needsManualEntry: false,
  },
  x: {
    name: "X",
    accent: "#0F1220",
    accentSoft: "rgba(15,18,32,0.07)",
    authRoute: "/api/auth/x",
    needsManualEntry: false,
  },
  linkedin: {
    name: "LinkedIn",
    accent: "#0A66C2",
    accentSoft: "rgba(10,102,194,0.10)",
    authRoute: "/api/auth/linkedin",
    // LinkedIn NO expone "quién vio tu perfil" ni "apariciones en búsquedas"
    // a aplicaciones externas por API. Esos dos números se capturan a mano
    // desde /settings, copiándolos del propio panel de LinkedIn.
    needsManualEntry: true,
  },
};

// Scopes que pedimos en cada OAuth. Ajusta si tu app tiene permisos distintos aprobados.
export const SCOPES = {
  meta: [
    "instagram_basic",
    "instagram_manage_insights",
    "pages_show_list",
    "pages_read_engagement",
    "business_management",
  ].join(","),
  tiktok: ["user.info.basic", "user.info.stats"].join(","),
  x: ["tweet.read", "users.read", "offline.access"].join(" "),
  linkedin: ["openid", "profile", "email"].join(" "),
};
