"use client";

import { useEffect, useState, useCallback } from "react";
import {
  AreaChart, Area, ResponsiveContainer, XAxis, YAxis, Tooltip, CartesianGrid,
} from "recharts";
import {
  Eye, Radar, MessageSquare, Search, TrendingUp, TrendingDown, Users,
  Link2, Info, Settings, RefreshCw, LogOut, PlugZap,
} from "lucide-react";
import { useRouter } from "next/navigation";
import { ORDER, PLATFORM_META } from "@/lib/platforms";
import { PLATFORM_ICONS } from "./icons";
import Orbit from "./Orbit";
import MetricCard from "./MetricCard";

const COLORS = {
  bg1: "#F5F3FF", bg2: "#FFF3F8", bg3: "#EEFCFA",
  surface: "#FFFFFF", surface2: "#F7F8FC",
  border: "#E6E8F2", borderSoft: "#EEF0F8",
  text: "#181C2A", muted: "#5B6272", faint: "#9AA1B4",
  indigo: "#7C5CFC",
};

const fmt = (n) => (n == null ? "—" : n.toLocaleString("es-MX"));

export default function Dashboard() {
  const router = useRouter();
  const [period, setPeriod] = useState(30);
  const [active, setActive] = useState("instagram");
  const [data, setData] = useState(null);
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);

  const load = useCallback(async (showSpinner) => {
    if (showSpinner) setRefreshing(true);
    try {
      const res = await fetch(`/api/data/summary?period=${period}`, { cache: "no-store" });
      const json = await res.json();
      setData(json.data);
      const firstConnected = ORDER.find((k) => json.data[k]?.connected);
      setActive((a) => (json.data[a]?.connected ? a : firstConnected || a));
    } finally {
      setLoading(false);
      setRefreshing(false);
    }
  }, [period]);

  useEffect(() => {
    load(false);
  }, [load]);

  async function handleLogout() {
    await fetch("/api/logout", { method: "POST" });
    router.push("/login");
    router.refresh();
  }

  if (loading || !data) {
    return <LoadingScreen />;
  }

  const anyConnected = ORDER.some((k) => data[k]?.connected);
  const p = PLATFORM_META[active];
  const d = data[active];

  const totalReach = ORDER.reduce((s, k) => s + (data[k]?.connected ? data[k].reach : 0), 0);
  const totalImpressions = ORDER.reduce((s, k) => s + (data[k]?.connected ? data[k].impressions : 0), 0);
  const totalMentions = ORDER.reduce((s, k) => s + (data[k]?.connected ? data[k].mentions : 0), 0);

  return (
    <div style={{
      minHeight: "100vh",
      background: `linear-gradient(160deg, ${COLORS.bg1} 0%, ${COLORS.bg2} 45%, ${COLORS.bg3} 100%)`,
      color: COLORS.text, fontFamily: "'Inter', sans-serif", padding: "28px 22px 60px",
    }}>
      <div style={{ maxWidth: 1180, margin: "0 auto" }}>
        {/* ---------- HEADER ---------- */}
        <div style={{ display: "flex", justifyContent: "space-between", alignItems: "flex-start", flexWrap: "wrap", gap: 16, marginBottom: 26 }}>
          <div>
            <div style={{ display: "flex", alignItems: "center", gap: 10, marginBottom: 6 }}>
              <div style={{
                width: 34, height: 34, borderRadius: 10,
                background: "linear-gradient(135deg, #8B5CF6, #EC4899)",
                display: "flex", alignItems: "center", justifyContent: "center",
                boxShadow: "0 4px 14px -3px rgba(139,92,246,0.55)",
              }}>
                <Radar size={18} color="#fff" strokeWidth={2.2} />
              </div>
              <h1 style={{ fontFamily: "'Space Grotesk', sans-serif", fontSize: 22, fontWeight: 700, margin: 0 }}>
                Centro de Control Social
              </h1>
            </div>
            <p style={{ margin: 0, color: COLORS.muted, fontSize: 13.5, maxWidth: 480 }}>
              Alcance, impresiones, menciones y tendencias de tus redes, en un solo lugar.
            </p>
          </div>

          <div style={{ display: "flex", gap: 8, alignItems: "center" }}>
            <IconButton onClick={() => load(true)} title="Actualizar datos">
              <RefreshCw size={15} className={refreshing ? "spin" : ""} />
            </IconButton>
            <IconButton onClick={() => router.push("/settings")} title="Configuración">
              <Settings size={15} />
            </IconButton>
            <IconButton onClick={handleLogout} title="Cerrar sesión">
              <LogOut size={15} />
            </IconButton>

            <div style={{ display: "flex", gap: 6, background: COLORS.surface, border: `1px solid ${COLORS.border}`, borderRadius: 12, padding: 4, boxShadow: "0 2px 10px -4px rgba(24,28,42,0.08)" }}>
              {[7, 30, 90].map((d2) => (
                <button
                  key={d2}
                  onClick={() => setPeriod(d2)}
                  style={{
                    border: "none", cursor: "pointer", padding: "7px 14px", borderRadius: 9,
                    fontSize: 12.5, fontWeight: 700,
                    background: period === d2 ? "linear-gradient(135deg, #8B5CF6, #EC4899)" : "transparent",
                    color: period === d2 ? "#fff" : COLORS.muted,
                  }}
                >
                  {d2}D
                </button>
              ))}
            </div>
          </div>
        </div>

        <style>{`
          @keyframes spin { from { transform: rotate(0deg); } to { transform: rotate(360deg); } }
          .spin { animation: spin 1s linear infinite; }
        `}</style>

        {!anyConnected && (
          <div style={{
            display: "flex", gap: 14, alignItems: "center", background: COLORS.surface,
            border: `1px solid ${COLORS.border}`, borderRadius: 16, padding: "20px 22px", marginBottom: 24,
            boxShadow: "0 8px 24px -14px rgba(24,28,42,0.12)",
          }}>
            <div style={{
              width: 44, height: 44, borderRadius: 12, background: "rgba(124,92,252,0.12)",
              display: "flex", alignItems: "center", justifyContent: "center", flexShrink: 0,
            }}>
              <PlugZap size={22} color={COLORS.indigo} />
            </div>
            <div style={{ flex: 1 }}>
              <div style={{ fontWeight: 700, fontSize: 15, marginBottom: 3 }}>Aún no conectas ninguna red</div>
              <div style={{ fontSize: 13, color: COLORS.muted }}>
                Ve a Configuración, ingresa las credenciales de la app que crees en cada plataforma y conéctala. Los datos aparecerán aquí en cuanto termines.
              </div>
            </div>
            <button
              onClick={() => router.push("/settings")}
              style={{
                padding: "10px 18px", borderRadius: 10, border: "none",
                background: "linear-gradient(135deg, #8B5CF6, #EC4899)", color: "#fff",
                fontWeight: 700, fontSize: 13, cursor: "pointer", whiteSpace: "nowrap",
              }}
            >
              Ir a Configuración
            </button>
          </div>
        )}

        {/* ---------- HERO ---------- */}
        <div style={{
          display: "flex", gap: 28, flexWrap: "wrap", alignItems: "center",
          background: COLORS.surface, border: `1px solid ${COLORS.border}`, borderRadius: 20,
          padding: 26, marginBottom: 26, boxShadow: "0 8px 30px -12px rgba(24,28,42,0.10)",
        }}>
          <Orbit data={data} active={active} onSelect={setActive} />

          <div style={{ flex: "1 1 260px", display: "flex", flexDirection: "column", gap: 16 }}>
            <div>
              <div style={{ fontSize: 12, color: COLORS.muted, marginBottom: 4 }}>Alcance total · últimos {period} días</div>
              <div style={{
                fontFamily: "'Space Grotesk', sans-serif", fontSize: 42, fontWeight: 700,
                background: "linear-gradient(135deg, #7C5CFC, #EC4899)",
                WebkitBackgroundClip: "text", WebkitTextFillColor: "transparent", backgroundClip: "text",
              }}>
                {fmt(totalReach)}
              </div>
            </div>
            <div style={{ display: "flex", gap: 22, flexWrap: "wrap" }}>
              <div>
                <div style={{ fontSize: 11.5, color: COLORS.muted }}>Impresiones totales</div>
                <div style={{ fontFamily: "'JetBrains Mono', monospace", fontSize: 17, fontWeight: 700 }}>{fmt(totalImpressions)}</div>
              </div>
              <div>
                <div style={{ fontSize: 11.5, color: COLORS.muted }}>Menciones totales</div>
                <div style={{ fontFamily: "'JetBrains Mono', monospace", fontSize: 17, fontWeight: 700 }}>{fmt(totalMentions)}</div>
              </div>
            </div>
            <div style={{ fontSize: 12, color: COLORS.faint, lineHeight: 1.5 }}>
              El tamaño de cada nodo representa su parte del alcance total. Los nodos apagados aún no están conectados.
            </div>
          </div>
        </div>

        {/* ---------- TABS ---------- */}
        <div style={{ display: "flex", gap: 8, flexWrap: "wrap", marginBottom: 20 }}>
          {ORDER.map((key) => {
            const meta = PLATFORM_META[key];
            const Icon = PLATFORM_ICONS[key];
            const isActive = active === key;
            const isConnected = data[key]?.connected;
            return (
              <button
                key={key}
                onClick={() => setActive(key)}
                style={{
                  display: "flex", alignItems: "center", gap: 8, cursor: "pointer",
                  padding: "9px 16px", borderRadius: 11,
                  border: `1.5px solid ${isActive ? meta.accent : COLORS.border}`,
                  background: isActive ? meta.accentSoft : COLORS.surface,
                  color: isActive ? COLORS.text : COLORS.muted,
                  fontSize: 13, fontWeight: 600, opacity: isConnected ? 1 : 0.55,
                  boxShadow: isActive ? `0 4px 14px -6px ${meta.accent}77` : "0 2px 8px -4px rgba(24,28,42,0.06)",
                }}
              >
                <Icon size={15} color={meta.accent} />
                {meta.name}
                {!isConnected && <span style={{ fontSize: 10, color: COLORS.faint }}>· sin conectar</span>}
              </button>
            );
          })}
        </div>

        {/* ---------- DETALLE ---------- */}
        <div style={{
          background: COLORS.surface, border: `1px solid ${COLORS.border}`, borderRadius: 20, padding: 24,
          boxShadow: "0 8px 30px -14px rgba(24,28,42,0.10)",
        }}>
          {!d?.connected ? (
            <NotConnected platform={active} onGoSettings={() => router.push("/settings")} />
          ) : (
            <PlatformDetail platform={active} d={d} />
          )}
        </div>
      </div>
    </div>
  );
}

function PlatformDetail({ platform, d }) {
  const meta = PLATFORM_META[platform];
  const Icon = PLATFORM_ICONS[platform];

  return (
    <>
      <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", flexWrap: "wrap", gap: 12, marginBottom: 20 }}>
        <div style={{ display: "flex", alignItems: "center", gap: 10 }}>
          <div style={{
            width: 38, height: 38, borderRadius: 11, background: meta.accentSoft,
            display: "flex", alignItems: "center", justifyContent: "center",
          }}>
            <Icon size={19} color={meta.accent} />
          </div>
          <div style={{ fontFamily: "'Space Grotesk', sans-serif", fontWeight: 700, fontSize: 16 }}>{meta.name}</div>
        </div>
        <div style={{
          display: "flex", alignItems: "center", gap: 6, fontSize: 12.5, fontWeight: 700,
          padding: "6px 12px", borderRadius: 20,
          color: d.deltaPct >= 0 ? "#0E9F6E" : "#E02424",
          background: d.deltaPct >= 0 ? "#DEF7EC" : "#FDE8E8",
        }}>
          {d.deltaPct >= 0 ? <TrendingUp size={14} /> : <TrendingDown size={14} />}
          {d.deltaPct >= 0 ? "+" : ""}{d.deltaPct}% vs. periodo anterior
        </div>
      </div>

      {d.note && (
        <div style={{
          display: "flex", gap: 10, alignItems: "flex-start", background: COLORS.surface2,
          border: `1px solid ${COLORS.borderSoft}`, borderRadius: 10, padding: "10px 14px",
          fontSize: 12, color: COLORS.muted, marginBottom: 18,
        }}>
          <Info size={14} color={COLORS.indigo} style={{ flexShrink: 0, marginTop: 1 }} />
          {d.note}
        </div>
      )}

      <div style={{ display: "flex", gap: 14, flexWrap: "wrap", marginBottom: 22 }}>
        <MetricCard icon={Radar} label="Alcance" value={fmt(d.reach)} accent={meta.accent} sub="cuentas únicas alcanzadas" />
        <MetricCard icon={Eye} label="Impresiones" value={fmt(d.impressions)} accent={meta.accent} sub="veces que se mostró tu contenido" />
        <MetricCard icon={Users} label="Vistas de perfil" value={fmt(d.profileViews)} accent={meta.accent} sub="visitas a tu perfil" />
        <MetricCard icon={MessageSquare} label="Menciones" value={fmt(d.mentions)} accent={meta.accent} sub="veces que te nombraron" />
        {d.searchAppearances != null && (
          <MetricCard icon={Search} label="Apariciones en búsquedas" value={fmt(d.searchAppearances)} accent={meta.accent} sub="capturado manualmente" />
        )}
      </div>

      <div style={{ marginBottom: 22 }}>
        <div style={{ fontSize: 12.5, color: COLORS.muted, marginBottom: 8, fontWeight: 700 }}>Tendencia</div>
        <div style={{ height: 180 }}>
          <ResponsiveContainer width="100%" height="100%">
            <AreaChart data={d.trend} margin={{ top: 6, right: 6, left: -18, bottom: 0 }}>
              <defs>
                <linearGradient id={`grad-${platform}`} x1="0" y1="0" x2="0" y2="1">
                  <stop offset="0%" stopColor={meta.accent} stopOpacity={0.35} />
                  <stop offset="100%" stopColor={meta.accent} stopOpacity={0} />
                </linearGradient>
              </defs>
              <CartesianGrid stroke={COLORS.borderSoft} vertical={false} />
              <XAxis dataKey="day" tick={{ fill: COLORS.faint, fontSize: 10.5 }} axisLine={{ stroke: COLORS.border }} tickLine={false} />
              <YAxis tick={{ fill: COLORS.faint, fontSize: 10.5 }} axisLine={false} tickLine={false} width={44} />
              <Tooltip
                contentStyle={{ background: "#FFFFFF", border: `1px solid ${COLORS.border}`, borderRadius: 10, fontSize: 12 }}
                labelFormatter={(l) => `Día ${l}`}
                formatter={(v) => [fmt(v), "Valor"]}
              />
              <Area type="monotone" dataKey="valor" stroke={meta.accent} strokeWidth={2.4} fill={`url(#grad-${platform})`} />
            </AreaChart>
          </ResponsiveContainer>
        </div>
        {d.trend.length < 3 && (
          <div style={{ fontSize: 11.5, color: COLORS.faint, marginTop: 6 }}>
            La tendencia se va formando con cada visita al dashboard — vuelve en unos días para ver la curva completa.
          </div>
        )}
      </div>

      <div style={{ display: "flex", gap: 20, flexWrap: "wrap" }}>
        <div style={{ flex: "1 1 280px" }}>
          <div style={{ fontSize: 12.5, color: COLORS.muted, marginBottom: 10, fontWeight: 700 }}>Menciones recientes</div>
          {d.mentionsList?.length ? (
            <div style={{ display: "flex", flexDirection: "column", gap: 8 }}>
              {d.mentionsList.map((m, i) => (
                <div key={i} style={{
                  display: "flex", justifyContent: "space-between", alignItems: "center",
                  background: COLORS.surface2, border: `1px solid ${COLORS.borderSoft}`,
                  borderRadius: 10, padding: "9px 12px", fontSize: 12.5,
                }}>
                  <span><strong>{m.who}</strong> <span style={{ color: COLORS.muted }}>{m.action}</span></span>
                  <span style={{ color: COLORS.faint, fontSize: 11, flexShrink: 0, marginLeft: 10 }}>{m.when}</span>
                </div>
              ))}
            </div>
          ) : (
            <div style={{ fontSize: 12.5, color: COLORS.faint }}>Sin menciones recientes detectadas.</div>
          )}
        </div>

        <div style={{
          flex: "1 1 240px", display: "flex", alignItems: "center", gap: 10,
          background: COLORS.surface2, border: `1.5px dashed ${COLORS.border}`,
          borderRadius: 10, padding: "14px 14px", fontSize: 12, color: COLORS.muted,
        }}>
          <Link2 size={16} style={{ flexShrink: 0 }} />
          {meta.name} no expone un listado de identidades de quién te buscó o vio tu perfil — solo agregados.
        </div>
      </div>
    </>
  );
}

function NotConnected({ platform, onGoSettings }) {
  const meta = PLATFORM_META[platform];
  const Icon = PLATFORM_ICONS[platform];
  return (
    <div style={{ display: "flex", flexDirection: "column", alignItems: "center", justifyContent: "center", padding: "50px 20px", textAlign: "center" }}>
      <div style={{
        width: 56, height: 56, borderRadius: 16, background: meta.accentSoft,
        display: "flex", alignItems: "center", justifyContent: "center", marginBottom: 16,
      }}>
        <Icon size={26} color={meta.accent} />
      </div>
      <div style={{ fontWeight: 700, fontSize: 16, marginBottom: 6 }}>{meta.name} no está conectado</div>
      <div style={{ fontSize: 13, color: COLORS.muted, maxWidth: 360, marginBottom: 18 }}>
        Ve a Configuración para ingresar tus credenciales y conectar tu cuenta de {meta.name}.
      </div>
      <button
        onClick={onGoSettings}
        style={{
          padding: "10px 20px", borderRadius: 10, border: "none",
          background: meta.accent, color: "#fff", fontWeight: 700, fontSize: 13, cursor: "pointer",
        }}
      >
        Conectar {meta.name}
      </button>
    </div>
  );
}

function IconButton({ children, onClick, title }) {
  return (
    <button
      onClick={onClick}
      title={title}
      style={{
        width: 36, height: 36, borderRadius: 10, border: `1px solid ${COLORS.border}`,
        background: COLORS.surface, display: "flex", alignItems: "center", justifyContent: "center",
        cursor: "pointer", color: COLORS.muted, boxShadow: "0 2px 10px -4px rgba(24,28,42,0.08)",
      }}
    >
      {children}
    </button>
  );
}

function LoadingScreen() {
  return (
    <div style={{
      minHeight: "100vh", display: "flex", alignItems: "center", justifyContent: "center",
      background: `linear-gradient(160deg, ${COLORS.bg1} 0%, ${COLORS.bg2} 45%, ${COLORS.bg3} 100%)`,
    }}>
      <div style={{ display: "flex", flexDirection: "column", alignItems: "center", gap: 12 }}>
        <div style={{
          width: 42, height: 42, borderRadius: 12, background: "linear-gradient(135deg, #8B5CF6, #EC4899)",
          display: "flex", alignItems: "center", justifyContent: "center",
        }}>
          <Radar size={22} color="#fff" className="spin" />
        </div>
        <style>{`@keyframes spin { from { transform: rotate(0deg); } to { transform: rotate(360deg); } } .spin { animation: spin 1.2s linear infinite; }`}</style>
        <div style={{ color: COLORS.muted, fontSize: 13 }}>Cargando tus datos…</div>
      </div>
    </div>
  );
}
