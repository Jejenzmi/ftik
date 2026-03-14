"use client";
import { useEffect } from "react";

export default function Error({ error, reset }: { error: Error & { digest?: string }; reset: () => void }) {
  useEffect(() => { console.error(error); }, [error]);
  return (
    <div style={{ minHeight: "60vh", display: "flex", alignItems: "center", justifyContent: "center", padding: "40px 24px", flexDirection: "column", gap: 20, textAlign: "center" }}>
      <div style={{ fontSize: "4rem" }}>⚠️</div>
      <h2 style={{ fontFamily: "var(--font-sora,sans-serif)", fontSize: "1.6rem", fontWeight: 800, color: "#08112a" }}>Terjadi Kesalahan</h2>
      <p style={{ color: "#6b7fa8", maxWidth: 460, lineHeight: 1.7 }}>Maaf, terjadi kesalahan yang tidak terduga. Coba muat ulang halaman atau kembali ke beranda.</p>
      <div style={{ display: "flex", gap: 12 }}>
        <button onClick={reset} style={{ padding: "11px 24px", borderRadius: 10, background: "linear-gradient(135deg,#2563eb,#1b4590)", color: "#fff", border: "none", fontWeight: 700, cursor: "pointer", fontSize: ".88rem" }}>🔄 Coba Lagi</button>
        <a href="/" style={{ padding: "11px 24px", borderRadius: 10, background: "#f0f4ff", color: "#08112a", border: "1px solid #e8edf8", fontWeight: 600, cursor: "pointer", fontSize: ".88rem" }}>🏠 Beranda</a>
      </div>
    </div>
  );
}
