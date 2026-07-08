"use client";

import { ORDER, PLATFORM_META } from "@/lib/platforms";
import { PLATFORM_ICONS } from "./icons";

const COLORS = { border: "#E6E8F2" };

export default function Orbit({ data, active, onSelect }) {
  const size = 340;
  const cx = size / 2, cy = size / 2;
  const orbitR = 122;
  const maxNode = 42, minNode = 24;

  const shares = ORDER.map((k) => shareOf(data, k));
  const maxShare = Math.max(...shares, 0.0001);

  return (
    <div style={{ position: "relative", width: size, height: size, flexShrink: 0 }}>
      <svg width={size} height={size} style={{ position: "absolute", inset: 0 }}>
        <circle cx={cx} cy={cy} r={orbitR} fill="none" stroke={COLORS.border} strokeWidth="1.5" strokeDasharray="2 7" />
        <circle cx={cx} cy={cy} r={orbitR * 0.62} fill="none" stroke={COLORS.border} strokeWidth="1.5" strokeDasharray="2 7" opacity="0.7" />
      </svg>

      <div style={{
        position: "absolute", left: cx, top: cy, transform: "translate(-50%,-50%)",
        width: 78, height: 78, borderRadius: "50%",
        background: "linear-gradient(135deg, #8B5CF6, #EC4899)",
        display: "flex", alignItems: "center", justifyContent: "center",
        boxShadow: "0 8px 24px -6px rgba(139,92,246,0.55), 0 0 0 6px #FFFFFF",
        zIndex: 5,
      }}>
        <span style={{ fontFamily: "'Space Grotesk', sans-serif", fontWeight: 700, fontSize: 13, color: "#fff" }}>TÚ</span>
      </div>

      {ORDER.map((key, i) => {
        const meta = PLATFORM_META[key];
        const Icon = PLATFORM_ICONS[key];
        const angle = (i / ORDER.length) * Math.PI * 2 - Math.PI / 2;
        const x = cx + orbitR * Math.cos(angle);
        const y = cy + orbitR * Math.sin(angle);
        const share = shareOf(data, key);
        const connected = data[key]?.connected;
        const size2 = minNode + (share / maxShare) * (maxNode - minNode);
        const isActive = active === key;

        return (
          <button
            key={key}
            onClick={() => onSelect(key)}
            title={connected ? `${meta.name} — ${Math.round(share * 100)}% del alcance total` : `${meta.name} — no conectado`}
            style={{
              position: "absolute", left: x, top: y, transform: "translate(-50%,-50%)",
              width: size2, height: size2, borderRadius: "50%", cursor: "pointer",
              background: isActive ? meta.accent : "#FFFFFF",
              border: `2.5px solid ${meta.accent}`,
              opacity: connected ? 1 : 0.4,
              display: "flex", alignItems: "center", justifyContent: "center",
              boxShadow: isActive ? `0 6px 18px -4px ${meta.accent}88` : "0 2px 8px -2px rgba(24,28,42,0.12)",
              transition: "all .25s ease", zIndex: isActive ? 4 : 3,
            }}
          >
            <Icon size={size2 * 0.44} color={isActive ? "#FFFFFF" : meta.accent} strokeWidth={2.2} />
          </button>
        );
      })}
    </div>
  );
}

function shareOf(data, key) {
  const total = ORDER.reduce((s, k) => s + (data[k]?.connected ? data[k].reach : 0), 0);
  if (!data[key]?.connected || total === 0) return 0;
  return data[key].reach / total;
}
