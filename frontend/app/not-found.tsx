import type { Metadata } from "next";
export const metadata: Metadata = { title: "404 – Halaman Tidak Ditemukan | FTIK UNISMU" };
export default function NotFound() {
  return (
    <main style={{ minHeight: "70vh", display: "flex", alignItems: "center", justifyContent: "center", padding: "60px 24px", background: "linear-gradient(180deg,#f0f4ff,#fff)" }}>
      <div style={{ textAlign: "center", maxWidth: 500 }}>
        <div style={{ fontFamily: "var(--font-sora,sans-serif)", fontSize: "8rem", fontWeight: 800, color: "#e8edf8", lineHeight: 1 }}>404</div>
        <h1 style={{ fontFamily: "var(--font-sora,sans-serif)", fontSize: "2rem", fontWeight: 800, color: "#08112a", marginBottom: 12, marginTop: -16 }}>Halaman Tidak Ditemukan</h1>
        <p style={{ color: "#6b7fa8", lineHeight: 1.75, marginBottom: 32 }}>Halaman yang Anda cari tidak ada atau telah dipindahkan. Silakan kembali ke beranda atau gunakan navigasi di atas.</p>
        <div style={{ display: "flex", gap: 12, justifyContent: "center" }}>
          <a href="/" style={{ padding: "12px 28px", borderRadius: 10, background: "linear-gradient(135deg,#2563eb,#1b4590)", color: "#fff", fontWeight: 700, fontSize: ".9rem" }}>🏠 Ke Beranda</a>
          <a href="/berita" style={{ padding: "12px 28px", borderRadius: 10, background: "#f0f4ff", color: "#08112a", fontWeight: 600, fontSize: ".9rem", border: "1px solid #e8edf8" }}>📰 Baca Berita</a>
        </div>
      </div>
    </main>
  );
}
