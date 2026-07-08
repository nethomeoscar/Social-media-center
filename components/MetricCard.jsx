"use client";

const COLORS = { surface: "#FFFFFF", border: "#E6E8F2", text: "#181C2A", muted: "#5B6272", faint: "#9AA1B4" };

export default function MetricCard({ icon: Icon, label, value, accent, sub }) {
  return (
    <div style={{
      background: COLORS.surface, border: `1px solid ${COLORS.border}`, borderRadius: 14,
      padding: "16px 18px", flex: "1 1 150px", minWidth: 150,
      boxShadow: "0 2px 10px -4px rgba(24,28,42,0.06)",
    }}>
      <div style={{ display: "flex", alignItems: "center", gap: 8, marginBottom: 10 }}>
        <div style={{
          width: 26, height: 26, borderRadius: 8, background: `${accent}1F`,
          display: "flex", alignItems: "center", justifyContent: "center",
        }}>
          <Icon size={14} color={accent} strokeWidth={2.3} />
        </div>
        <span style={{ fontSize: 12, color: COLORS.muted, letterSpacing: 0.3 }}>{label}</span>
      </div>
      <div style={{ fontFamily: "'JetBrains Mono', monospace", fontSize: 24, fontWeight: 700, color: COLORS.text }}>
        {value}
      </div>
      {sub && <div style={{ fontSize: 11.5, color: COLORS.faint, marginTop: 4 }}>{sub}</div>}
    </div>
  );
}
