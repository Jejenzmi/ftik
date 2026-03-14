"use client";
import { useState, useEffect } from "react";
import { newsApi, type NewsItem } from "../../lib/api";
import { useLang } from "../context/LanguageContext";

export default function NewsSection() {
  const { t } = useLang();
  const [items, setItems] = useState<NewsItem[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    newsApi.list({ status: "PUBLISH", limit: "7" }).then(res => {
      if (res.success && res.data) setItems(res.data.items);
      setLoading(false);
    });
  }, []);

  const featured = items[0];
  const rest = items.slice(1, 7);

  if (loading) return (
    <section style={{ padding: "80px 0", background: "#f4f7fc" }}>
      <div className="container" style={{ maxWidth: 1280, margin: "0 auto", padding: "0 32px", textAlign: "center", color: "#6b7fa8" }}>
        <div style={{ fontSize: "2rem", marginBottom: 12 }}>📰</div>
        <div>Memuat berita terbaru...</div>
      </div>
    </section>
  );

  return (
    <section id="news" style={{ padding: "80px 0", background: "#f4f7fc" }}>
      <div style={{ maxWidth: 1280, margin: "0 auto", padding: "0 32px" }}>
        {/* Section header */}
        <div style={{ textAlign: "center", marginBottom: 48 }}>
          <div style={{ display: "inline-flex", alignItems: "center", gap: 8, background: "rgba(37,99,235,0.1)", borderRadius: 20, padding: "6px 18px", fontSize: "0.78rem", fontWeight: 700, color: "#2563eb", letterSpacing: "1px", textTransform: "uppercase", marginBottom: 16 }}>
            📰 {"Berita & Informasi"}
          </div>
          <h2 style={{ fontFamily: "'Sora',sans-serif", fontSize: "clamp(1.6rem, 3vw, 2.2rem)", fontWeight: 800, color: "#08112a", marginBottom: 12 }}>
            {"Berita & Kegiatan Terkini"}
          </h2>
          <p style={{ color: "#374a7a", maxWidth: 480, margin: "0 auto" }}>
            {"Ikuti perkembangan dan pencapaian terbaru FTIK UNISMU"}
          </p>
        </div>

        {items.length === 0 ? (
          <div style={{ textAlign: "center", padding: "40px", color: "#6b7fa8" }}>Belum ada berita yang dipublikasikan.</div>
        ) : (
          <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 32 }} className="news-grid">
            {/* Featured */}
            {featured && (
              <div style={{ background: "#fff", borderRadius: 20, overflow: "hidden", boxShadow: "0 4px 24px rgba(10,22,40,0.08)", border: "1px solid #e8edf8" }}>
                {featured.thumbnail ? (
                  <img src={featured.thumbnail} alt={featured.title} style={{ width: "100%", height: 260, objectFit: "cover" }} />
                ) : (
                  <div style={{ width: "100%", height: 260, background: "linear-gradient(135deg,#08112a,#163360)", display: "flex", alignItems: "center", justifyContent: "center", fontSize: "3rem" }}>📰</div>
                )}
                <div style={{ padding: "24px 28px" }}>
                  <div style={{ display: "flex", gap: 8, marginBottom: 12 }}>
                    <span style={{ padding: "4px 12px", borderRadius: 20, background: "#eff6ff", color: "#2563eb", fontSize: "0.72rem", fontWeight: 700 }}>{featured.category}</span>
                    {featured.featured && <span style={{ padding: "4px 12px", borderRadius: 20, background: "#fef3c7", color: "#92400e", fontSize: "0.72rem", fontWeight: 700 }}>⭐ Featured</span>}
                  </div>
                  <h3 style={{ fontFamily: "'Sora',sans-serif", fontSize: "1.2rem", fontWeight: 800, color: "#08112a", marginBottom: 10, lineHeight: 1.4 }}>{featured.title}</h3>
                  {featured.excerpt && <p style={{ color: "#374a7a", fontSize: "0.88rem", lineHeight: 1.6, marginBottom: 14 }}>{featured.excerpt.slice(0, 180)}...</p>}
                  <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center" }}>
                    <span style={{ fontSize: "0.73rem", color: "#6b7fa8" }}>👁 {featured.viewCount} · {featured.publishedAt ? new Date(featured.publishedAt).toLocaleDateString("id-ID") : ""}</span>
                    <a href={`/berita/${featured.slug}`} style={{ padding: "8px 18px", borderRadius: 9, background: "linear-gradient(135deg,#2563eb,#1b4590)", color: "#fff", textDecoration: "none", fontSize: "0.78rem", fontWeight: 700 }}>Baca →</a>
                  </div>
                </div>
              </div>
            )}

            {/* Grid 3x2 */}
            <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gridTemplateRows: "repeat(3, auto)", gap: 14 }}>
              {rest.map(item => (
                <a key={item.id} href={`/berita/${item.slug}`} style={{ background: "#fff", borderRadius: 14, overflow: "hidden", border: "1px solid #e8edf8", textDecoration: "none", display: "block", transition: "transform .2s, box-shadow .2s" }}
                  onMouseEnter={e => { (e.currentTarget as HTMLElement).style.transform = "translateY(-3px)"; (e.currentTarget as HTMLElement).style.boxShadow = "0 8px 28px rgba(10,22,40,0.12)"; }}
                  onMouseLeave={e => { (e.currentTarget as HTMLElement).style.transform = "none"; (e.currentTarget as HTMLElement).style.boxShadow = "none"; }}>
                  {item.thumbnail ? (
                    <img src={item.thumbnail} alt={item.title} style={{ width: "100%", height: 90, objectFit: "cover" }} />
                  ) : (
                    <div style={{ width: "100%", height: 90, background: "linear-gradient(135deg,#08112a,#0b1a38)", display: "flex", alignItems: "center", justifyContent: "center", fontSize: "1.5rem" }}>📄</div>
                  )}
                  <div style={{ padding: "12px 14px" }}>
                    <span style={{ padding: "3px 8px", borderRadius: 10, background: "#f0f4ff", color: "#2563eb", fontSize: "0.65rem", fontWeight: 700, marginBottom: 6, display: "inline-block" }}>{item.category}</span>
                    <h4 style={{ fontSize: "0.8rem", fontWeight: 700, color: "#0b1a38", lineHeight: 1.4, margin: 0, display: "-webkit-box", WebkitLineClamp: 2, WebkitBoxOrient: "vertical", overflow: "hidden" }}>{item.title}</h4>
                    <div style={{ fontSize: "0.67rem", color: "#6b7fa8", marginTop: 6 }}>{item.publishedAt ? new Date(item.publishedAt).toLocaleDateString("id-ID") : ""}</div>
                  </div>
                </a>
              ))}
            </div>
          </div>
        )}

        <div style={{ textAlign: "center", marginTop: 36 }}>
          <a href="/berita" style={{ display: "inline-flex", alignItems: "center", gap: 8, padding: "12px 28px", borderRadius: 12, border: "2px solid #2563eb", color: "#2563eb", fontWeight: 700, fontSize: "0.88rem", textDecoration: "none" }}>
            Lihat Semua Berita →
          </a>
        </div>
      </div>
      <style>{`@media(max-width:900px){.news-grid{grid-template-columns:1fr!important}}`}</style>
    </section>
  );
}
