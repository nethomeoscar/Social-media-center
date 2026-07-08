"use client";

import { Suspense, useEffect, useState } from "react";
import { useSearchParams, useRouter } from "next/navigation";
import {
  Instagram, Facebook, Linkedin, Twitter, Music2, CheckCircle2,
  ExternalLink, ArrowLeft, Info, Save,
} from "lucide-react";

const CARDS = [
  {
    key: "meta",
    title: "Instagram + Facebook",
    subtitle: "Comparten un solo login de Meta",
    icon: Instagram,
    accent: "#E1306C",
    docsUrl: "https://developers.facebook.com/apps",
    fields: [
      { name: "clientId", label: "App ID" },
      { name: "clientSecret", label: "App Secret" },
    ],
    connectPlatform: "meta",
    help: "Crea una app tipo Business en developers.facebook.com, agrega los productos \"Facebook Login\" e \"Instagram Graph API\", y usa esta URL exacta como Redirect URI:",
  },
  {
    key: "tiktok",
    title: "TikTok",
    subtitle: "TikTok for Developers — Login Kit",
    icon: Music2,
    accent: "#00C2B8",
    docsUrl: "https://developers.tiktok.com/apps",
    fields: [
      { name: "clientId", label: "Client Key" },
      { name: "clientSecret", label: "Client Secret" },
    ],
    connectPlatform: "tiktok",
    help: "Crea una app en developers.tiktok.com con el producto \"Login Kit\". Usa esta Redirect URI exacta:",
  },
  {
    key: "x",
    title: "X",
    subtitle: "X Developer Portal — OAuth 2.0",
    icon: Twitter,
    accent: "#0F1220",
    docsUrl: "https://developer.x.com/en/portal/dashboard",
    fields: [
      { name: "clientId", label: "Client ID" },
      { name: "clientSecret", label: "Client Secret" },
    ],
    connectPlatform: "x",
    help: "Activa OAuth 2.0 como \"Confidential client\" en tu app de X. Usa esta Redirect URI exacta:",
  },
  {
    key: "linkedin",
    title: "LinkedIn",
    subtitle: "Sign In with LinkedIn (OpenID Connect)",
    icon: Linkedin,
    accent: "#0A66C2",
    docsUrl: "https://www.linkedin.com/developers/apps",
    fields: [
      { name: "clientId", label: "Client ID" },
      { name: "clientSecret", label: "Client Secret" },
    ],
    connectPlatform: "linkedin",
    help: "Agrega el producto \"Sign In with LinkedIn using OpenID Connect\". Usa esta Redirect URI exacta:",
  },
];

export default function SettingsPage() {
  return (
    <Suspense fallback={null}>
      <SettingsContent />
    </Suspense>
  );
}

function SettingsContent() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const [status, setStatus] = useState({});
  const [connected, setConnected] = useState({});
  const [forms, setForms] = useState({});
  const [saving, setSaving] = useState(null);
  const [appUrl, setAppUrl] = useState("");
  const [manual, setManual] = useState({ profileViews: "", searchAppearances: "" });
  const [manualSaved, setManualSaved] = useState(false);

  useEffect(() => {
    setAppUrl(window.location.origin);
    fetch("/api/credentials").then((r) => r.json()).then(setStatus);
  }, []);

  useEffect(() => {
    const connectedParam = searchParams.get("connected");
    if (connectedParam) {
      setConnected((c) => ({ ...c, [connectedParam]: true }));
    }
  }, [searchParams]);

  function updateField(cardKey, name, value) {
    setForms((f) => ({ ...f, [cardKey]: { ...f[cardKey], [name]: value } }));
  }

  async function saveCredentials(cardKey) {
    setSaving(cardKey);
    const body = { platform: cardKey, ...forms[cardKey] };
    await fetch("/api/credentials", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(body),
    });
    const updated = await fetch("/api/credentials").then((r) => r.json());
    setStatus(updated);
    setSaving(null);
  }

  async function saveManual(e) {
    e.preventDefault();
    await fetch("/api/linkedin/manual", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        profileViews: Number(manual.profileViews),
        searchAppearances: Number(manual.searchAppearances),
      }),
    });
    setManualSaved(true);
    setTimeout(() => setManualSaved(false), 2500);
  }

  const errorParam = searchParams.get("error");
  const warningParam = searchParams.get("warning");

  return (
    <div style={{
      minHeight: "100vh",
      background: "linear-gradient(160deg, #F5F3FF 0%, #FFF3F8 45%, #EEFCFA 100%)",
      padding: "28px 22px 60px", fontFamily: "'Inter', sans-serif", color: "#181C2A",
    }}>
      <div style={{ maxWidth: 880, margin: "0 auto" }}>
        <button
          onClick={() => router.push("/")}
          style={{
            display: "flex", alignItems: "center", gap: 6, background: "none", border: "none",
            color: "#5B6272", fontSize: 13, cursor: "pointer", marginBottom: 18, padding: 0,
          }}
        >
          <ArrowLeft size={15} /> Volver al dashboard
        </button>

        <h1 style={{ fontFamily: "'Space Grotesk', sans-serif", fontSize: 24, fontWeight: 700, marginBottom: 6 }}>
          Configuración de redes
        </h1>
        <p style={{ color: "#5B6272", fontSize: 13.5, marginBottom: 24, maxWidth: 560 }}>
          Ingresa las credenciales de la app que creaste en cada plataforma y conecta tu cuenta.
          Todo se guarda cifrado en tu propia base de Redis — nunca se comparte con nadie más.
        </p>

        {errorParam && (
          <Banner tone="error">
            Ocurrió un problema al conectar ({errorParam}). Revisa que las credenciales y la Redirect URI sean exactas, y vuelve a intentar.
          </Banner>
        )}
        {warningParam === "meta_no_pages" && (
          <Banner tone="warning">
            Conectamos tu cuenta de Meta, pero no encontramos ninguna Página de Facebook vinculada a una cuenta de Instagram Business/Creator. Revisa esa vinculación desde la app de Instagram → Configuración → Cuenta profesional.
          </Banner>
        )}

        <div style={{ display: "flex", flexDirection: "column", gap: 16 }}>
          {CARDS.map((card) => (
            <PlatformCard
              key={card.key}
              card={card}
              hasCreds={status[card.key]}
              justConnected={connected[card.connectPlatform]}
              values={forms[card.key] || {}}
              onChange={(name, value) => updateField(card.key, name, value)}
              onSave={() => saveCredentials(card.key)}
              saving={saving === card.key}
              appUrl={appUrl}
            />
          ))}
        </div>

        {/* ---- Captura manual de LinkedIn ---- */}
        <div style={{
          marginTop: 28, background: "#fff", border: "1px solid #E6E8F2", borderRadius: 16,
          padding: 22, boxShadow: "0 8px 24px -14px rgba(24,28,42,0.12)",
        }}>
          <div style={{ display: "flex", alignItems: "center", gap: 10, marginBottom: 10 }}>
            <div style={{
              width: 32, height: 32, borderRadius: 9, background: "rgba(10,102,194,0.1)",
              display: "flex", alignItems: "center", justifyContent: "center",
            }}>
              <Linkedin size={16} color="#0A66C2" />
            </div>
            <div style={{ fontWeight: 700, fontSize: 15 }}>Números manuales de LinkedIn</div>
          </div>
          <p style={{ fontSize: 12.5, color: "#5B6272", marginTop: 0, marginBottom: 14, lineHeight: 1.5 }}>
            LinkedIn no comparte "Quién vio tu perfil" ni "Apariciones en búsquedas" con ninguna app externa.
            Ábrelos en tu perfil de LinkedIn y copia los números aquí — cada vez que lo hagas se agrega un punto
            nuevo a tu gráfica de tendencia.
          </p>
          <form onSubmit={saveManual} style={{ display: "flex", gap: 12, flexWrap: "wrap", alignItems: "flex-end" }}>
            <div>
              <label style={{ fontSize: 12, fontWeight: 600, display: "block", marginBottom: 4 }}>Vistas de perfil</label>
              <input
                type="number" required min="0"
                value={manual.profileViews}
                onChange={(e) => setManual((m) => ({ ...m, profileViews: e.target.value }))}
                style={inputStyle}
              />
            </div>
            <div>
              <label style={{ fontSize: 12, fontWeight: 600, display: "block", marginBottom: 4 }}>Apariciones en búsquedas</label>
              <input
                type="number" required min="0"
                value={manual.searchAppearances}
                onChange={(e) => setManual((m) => ({ ...m, searchAppearances: e.target.value }))}
                style={inputStyle}
              />
            </div>
            <button type="submit" style={{
              display: "flex", alignItems: "center", gap: 6, padding: "10px 16px", borderRadius: 10,
              border: "none", background: "#0A66C2", color: "#fff", fontWeight: 700, fontSize: 13, cursor: "pointer",
            }}>
              <Save size={14} /> Guardar
            </button>
            {manualSaved && <span style={{ color: "#0E9F6E", fontSize: 12.5, fontWeight: 600 }}>¡Guardado!</span>}
          </form>
        </div>
      </div>
    </div>
  );
}

function PlatformCard({ card, hasCreds, justConnected, values, onChange, onSave, saving, appUrl }) {
  const Icon = card.icon;
  const redirectUri = `${appUrl}/api/auth/${card.connectPlatform}/callback`;

  return (
    <div style={{
      background: "#fff", border: "1px solid #E6E8F2", borderRadius: 16, padding: 22,
      boxShadow: "0 8px 24px -14px rgba(24,28,42,0.12)",
    }}>
      <div style={{ display: "flex", justifyContent: "space-between", alignItems: "flex-start", flexWrap: "wrap", gap: 12, marginBottom: 14 }}>
        <div style={{ display: "flex", alignItems: "center", gap: 10 }}>
          <div style={{
            width: 36, height: 36, borderRadius: 10, background: `${card.accent}1A`,
            display: "flex", alignItems: "center", justifyContent: "center",
          }}>
            <Icon size={18} color={card.accent} />
          </div>
          <div>
            <div style={{ fontWeight: 700, fontSize: 15 }}>{card.title}</div>
            <div style={{ fontSize: 12, color: "#5B6272" }}>{card.subtitle}</div>
          </div>
        </div>
        <a href={card.docsUrl} target="_blank" rel="noreferrer" style={{
          display: "flex", alignItems: "center", gap: 5, fontSize: 12, color: "#5B6272", textDecoration: "none",
        }}>
          Crear app <ExternalLink size={12} />
        </a>
      </div>

      <div style={{
        fontSize: 11.5, color: "#5B6272", background: "#F7F8FC", border: "1px dashed #E6E8F2",
        borderRadius: 8, padding: "8px 10px", marginBottom: 14, lineHeight: 1.5,
      }}>
        {card.help}
        <br />
        <code style={{ color: "#181C2A", wordBreak: "break-all" }}>{redirectUri || "cargando…"}</code>
      </div>

      <div style={{ display: "flex", gap: 10, flexWrap: "wrap", marginBottom: 14 }}>
        {card.fields.map((f) => (
          <div key={f.name} style={{ flex: "1 1 200px" }}>
            <label style={{ fontSize: 12, fontWeight: 600, display: "block", marginBottom: 4 }}>{f.label}</label>
            <input
              type="password"
              placeholder={hasCreds ? "•••••••••••• (ya guardado)" : ""}
              value={values[f.name] || ""}
              onChange={(e) => onChange(f.name, e.target.value)}
              style={inputStyle}
            />
          </div>
        ))}
      </div>

      <div style={{ display: "flex", gap: 10, alignItems: "center", flexWrap: "wrap" }}>
        <button
          onClick={onSave}
          disabled={saving}
          style={{
            padding: "9px 16px", borderRadius: 10, border: `1.5px solid ${card.accent}`,
            background: "#fff", color: card.accent, fontWeight: 700, fontSize: 13, cursor: "pointer",
          }}
        >
          {saving ? "Guardando..." : "Guardar credenciales"}
        </button>

        <a
          href={hasCreds ? `/api/auth/${card.connectPlatform}` : undefined}
          style={{
            padding: "9px 16px", borderRadius: 10, border: "none",
            background: hasCreds ? card.accent : "#E6E8F2",
            color: hasCreds ? "#fff" : "#9AA1B4",
            fontWeight: 700, fontSize: 13, textDecoration: "none",
            pointerEvents: hasCreds ? "auto" : "none",
          }}
        >
          Conectar cuenta
        </a>

        {justConnected && (
          <span style={{ display: "flex", alignItems: "center", gap: 5, color: "#0E9F6E", fontSize: 12.5, fontWeight: 600 }}>
            <CheckCircle2 size={14} /> Conectado
          </span>
        )}
      </div>
    </div>
  );
}

function Banner({ tone, children }) {
  const colors = tone === "error"
    ? { bg: "#FDE8E8", border: "#F8B4B4", text: "#9B1C1C" }
    : { bg: "#FEF3C7", border: "#FDE68A", text: "#92400E" };
  return (
    <div style={{
      display: "flex", gap: 10, alignItems: "flex-start", background: colors.bg,
      border: `1px solid ${colors.border}`, color: colors.text, borderRadius: 10,
      padding: "10px 14px", fontSize: 12.5, marginBottom: 18,
    }}>
      <Info size={15} style={{ flexShrink: 0, marginTop: 1 }} />
      <span>{children}</span>
    </div>
  );
}

const inputStyle = {
  width: "100%", padding: "9px 11px", borderRadius: 9, border: "1px solid #E6E8F2",
  fontSize: 13.5, outline: "none",
};
