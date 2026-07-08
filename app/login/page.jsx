"use client";

import { Suspense, useState } from "react";
import { useRouter, useSearchParams } from "next/navigation";
import { Lock, Radar } from "lucide-react";

export default function LoginPage() {
  return (
    <Suspense fallback={null}>
      <LoginForm />
    </Suspense>
  );
}

function LoginForm() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const [password, setPassword] = useState("");
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);

  async function handleSubmit(e) {
    e.preventDefault();
    setError("");
    setLoading(true);
    try {
      const res = await fetch("/api/session", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ password }),
      });
      const json = await res.json();
      if (!res.ok) {
        setError(json.error || "No se pudo iniciar sesión.");
        return;
      }
      const next = searchParams.get("next") || "/";
      router.push(next);
      router.refresh();
    } finally {
      setLoading(false);
    }
  }

  return (
    <div
      style={{
        minHeight: "100vh",
        display: "flex",
        alignItems: "center",
        justifyContent: "center",
        background: "linear-gradient(160deg, #F5F3FF 0%, #FFF3F8 45%, #EEFCFA 100%)",
        padding: 20,
      }}
    >
      <form
        onSubmit={handleSubmit}
        style={{
          background: "#fff",
          borderRadius: 20,
          padding: "36px 32px",
          width: 360,
          boxShadow: "0 20px 60px -20px rgba(24,28,42,0.25)",
          border: "1px solid #E6E8F2",
        }}
      >
        <div style={{ display: "flex", alignItems: "center", gap: 10, marginBottom: 8 }}>
          <div
            style={{
              width: 34, height: 34, borderRadius: 10,
              background: "linear-gradient(135deg, #8B5CF6, #EC4899)",
              display: "flex", alignItems: "center", justifyContent: "center",
            }}
          >
            <Radar size={18} color="#fff" />
          </div>
          <h1 style={{ fontFamily: "'Space Grotesk', sans-serif", fontSize: 18, fontWeight: 700, margin: 0 }}>
            Centro de Control Social
          </h1>
        </div>
        <p style={{ color: "#5B6272", fontSize: 13, marginTop: 0, marginBottom: 22 }}>
          Este panel es privado. Ingresa tu contraseña para continuar.
        </p>

        <label style={{ fontSize: 12.5, fontWeight: 600, color: "#181C2A", display: "block", marginBottom: 6 }}>
          Contraseña
        </label>
        <div style={{ position: "relative", marginBottom: 16 }}>
          <Lock size={15} color="#9AA1B4" style={{ position: "absolute", left: 12, top: 12 }} />
          <input
            type="password"
            value={password}
            onChange={(e) => setPassword(e.target.value)}
            autoFocus
            required
            style={{
              width: "100%", padding: "10px 12px 10px 34px", borderRadius: 10,
              border: "1px solid #E6E8F2", fontSize: 14, outline: "none",
            }}
          />
        </div>

        {error && (
          <div style={{ color: "#E02424", fontSize: 12.5, marginBottom: 14 }}>{error}</div>
        )}

        <button
          type="submit"
          disabled={loading}
          style={{
            width: "100%", padding: "11px 0", borderRadius: 10, border: "none",
            background: "linear-gradient(135deg, #8B5CF6, #EC4899)", color: "#fff",
            fontWeight: 700, fontSize: 14, cursor: "pointer", opacity: loading ? 0.7 : 1,
          }}
        >
          {loading ? "Entrando..." : "Entrar"}
        </button>
      </form>
    </div>
  );
}
