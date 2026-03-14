"use client";
import { useState, FormEvent } from "react";
import { useAuth } from "../context/AuthContext";
import { useRouter } from "next/navigation";

export default function LoginPage() {
  const { login } = useAuth();
  const router = useRouter();
  const [username, setUsername] = useState("");
  const [password, setPassword] = useState("");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const [showPassword, setShowPassword] = useState(false);

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault();
    if (!username || !password) { setError("Username dan password wajib diisi"); return; }
    setLoading(true);
    setError("");
    const result = await login(username, password);
    if (result.success) {
      router.push("/admin");
    } else {
      setError(result.message || "Username atau password salah");
      setLoading(false);
    }
  };

  return (
    <div style={{ minHeight: "100vh", background: "linear-gradient(135deg, #08112a 0%, #0b1a38 50%, #163360 100%)", display: "flex", alignItems: "center", justifyContent: "center", padding: 24, position: "relative", overflow: "hidden" }}>
      {/* Background decorations */}
      <div style={{ position: "absolute", top: -100, right: -100, width: 400, height: 400, borderRadius: "50%", background: "rgba(37,99,235,0.08)" }} />
      <div style={{ position: "absolute", bottom: -80, left: -80, width: 300, height: 300, borderRadius: "50%", background: "rgba(245,158,11,0.06)" }} />

      <div style={{ width: "100%", maxWidth: 440, position: "relative", zIndex: 1 }}>
        {/* Card */}
        <div style={{ background: "#fff", borderRadius: 24, padding: "44px 40px", boxShadow: "0 32px 80px rgba(0,0,0,0.4)" }}>
          {/* Logo */}
          <div style={{ textAlign: "center", marginBottom: 32 }}>
            <div style={{ width: 64, height: 64, borderRadius: 18, background: "linear-gradient(135deg,#2563eb,#1b4590)", display: "flex", alignItems: "center", justifyContent: "center", fontWeight: 900, fontSize: "1.3rem", color: "#fff", margin: "0 auto 16px", boxShadow: "0 8px 24px rgba(37,99,235,0.35)" }}>
              FT
            </div>
            <h1 style={{ fontFamily: "'Sora',sans-serif", fontSize: "1.4rem", fontWeight: 800, color: "#08112a", marginBottom: 4 }}>
              FTIK UNISMU
            </h1>
            <p style={{ fontSize: "0.82rem", color: "#6b7fa8" }}>Admin Panel — Masuk untuk melanjutkan</p>
          </div>

          {/* Error */}
          {error && (
            <div style={{ background: "#fee2e2", border: "1px solid #fca5a5", borderRadius: 10, padding: "11px 16px", marginBottom: 20, display: "flex", alignItems: "center", gap: 8 }}>
              <span>⚠️</span>
              <span style={{ fontSize: "0.82rem", color: "#991b1b", fontWeight: 500 }}>{error}</span>
            </div>
          )}

          {/* Form */}
          <div style={{ display: "flex", flexDirection: "column", gap: 18 }}>
            <div>
              <label style={{ display: "block", fontSize: "0.78rem", fontWeight: 600, color: "#374a7a", marginBottom: 7 }}>
                Username atau Email
              </label>
              <div style={{ position: "relative" }}>
                <span style={{ position: "absolute", left: 13, top: "50%", transform: "translateY(-50%)", fontSize: "0.95rem" }}>👤</span>
                <input
                  type="text" value={username} onChange={e => setUsername(e.target.value)}
                  placeholder="admin"
                  style={{ width: "100%", padding: "11px 14px 11px 38px", borderRadius: 11, border: "1.5px solid #dde4f0", background: "#fafbff", fontSize: "0.88rem", color: "#0b1a38", outline: "none", boxSizing: "border-box" }}
                  onFocus={e => (e.target.style.borderColor = "#2563eb")}
                  onBlur={e => (e.target.style.borderColor = "#dde4f0")}
                  disabled={loading}
                />
              </div>
            </div>

            <div>
              <label style={{ display: "block", fontSize: "0.78rem", fontWeight: 600, color: "#374a7a", marginBottom: 7 }}>
                Password
              </label>
              <div style={{ position: "relative" }}>
                <span style={{ position: "absolute", left: 13, top: "50%", transform: "translateY(-50%)", fontSize: "0.95rem" }}>🔒</span>
                <input
                  type={showPassword ? "text" : "password"}
                  value={password} onChange={e => setPassword(e.target.value)}
                  placeholder="••••••••"
                  style={{ width: "100%", padding: "11px 44px 11px 38px", borderRadius: 11, border: "1.5px solid #dde4f0", background: "#fafbff", fontSize: "0.88rem", color: "#0b1a38", outline: "none", boxSizing: "border-box" }}
                  onFocus={e => (e.target.style.borderColor = "#2563eb")}
                  onBlur={e => (e.target.style.borderColor = "#dde4f0")}
                  onKeyDown={e => e.key === "Enter" && handleSubmit(e as unknown as FormEvent)}
                  disabled={loading}
                />
                <button
                  type="button" onClick={() => setShowPassword(!showPassword)}
                  style={{ position: "absolute", right: 12, top: "50%", transform: "translateY(-50%)", background: "none", border: "none", cursor: "pointer", fontSize: "0.85rem", color: "#6b7fa8" }}>
                  {showPassword ? "🙈" : "👁"}
                </button>
              </div>
            </div>

            <button
              onClick={handleSubmit}
              disabled={loading}
              style={{ width: "100%", padding: "13px", borderRadius: 12, border: "none", background: loading ? "#93b4f0" : "linear-gradient(135deg,#2563eb,#1b4590)", color: "#fff", fontSize: "0.92rem", fontWeight: 700, cursor: loading ? "not-allowed" : "pointer", display: "flex", alignItems: "center", justifyContent: "center", gap: 8, marginTop: 4, transition: "all .2s", boxShadow: loading ? "none" : "0 6px 20px rgba(37,99,235,0.35)" }}>
              {loading ? (
                <>
                  <span style={{ display: "inline-block", width: 16, height: 16, border: "2px solid rgba(255,255,255,0.3)", borderTopColor: "#fff", borderRadius: "50%", animation: "spin .7s linear infinite" }} />
                  Memverifikasi...
                </>
              ) : "🔐 Masuk ke Admin Panel"}
            </button>
          </div>

          {/* Demo credentials */}
          <div style={{ marginTop: 24, padding: "14px", background: "#f8faff", borderRadius: 12, border: "1px solid #e8edf8" }}>
            <div style={{ fontSize: "0.72rem", fontWeight: 700, color: "#374a7a", marginBottom: 8, textTransform: "uppercase", letterSpacing: "0.5px" }}>Demo Credentials:</div>
            {[
              { u: "admin", p: "Admin@1234", r: "Administrator" },
              { u: "editor", p: "Editor@1234", r: "Editor" },
            ].map(c => (
              <button key={c.u} onClick={() => { setUsername(c.u); setPassword(c.p); }}
                style={{ display: "block", width: "100%", padding: "7px 10px", borderRadius: 8, border: "1px solid #dde4f0", background: "#fff", cursor: "pointer", marginBottom: 5, textAlign: "left", fontSize: "0.76rem", color: "#163360" }}>
                <strong>{c.u}</strong> / {c.p} — <span style={{ color: "#6b7fa8" }}>{c.r}</span>
              </button>
            ))}
          </div>
        </div>

        <p style={{ textAlign: "center", marginTop: 16, fontSize: "0.73rem", color: "rgba(255,255,255,0.35)" }}>
          © 2025 FTIK UNISMU — Sistem dikelola secara aman
        </p>
      </div>
      <style>{`@keyframes spin{to{transform:rotate(360deg)}}`}</style>
    </div>
  );
}
