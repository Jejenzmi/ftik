import type { Metadata } from "next";
import Navbar from "../components/Navbar";
import Footer from "../components/Footer";
import Topbar from "../components/Topbar";

export const metadata: Metadata = {
  title: "Berita & Kegiatan",
  description: "Berita dan kegiatan terkini dari Fakultas Teknik dan Ilmu Komputer UNISMU.",
};

const API = process.env.NEXT_PUBLIC_API_URL || "http://localhost:5000/api";
const UPLOAD = process.env.NEXT_PUBLIC_UPLOAD_URL || "http://localhost:5000";

interface NewsItem {
  id: number; slug: string; title: string; excerpt?: string;
  thumbnail?: string; category: string; viewCount: number;
  publishedAt?: string; featured: boolean;
}

async function fetchNews(page = 1, category = "") {
  try {
    const qs = new URLSearchParams({ status: "PUBLISH", limit: "12", page: String(page) });
    if (category) qs.set("category", category);
    const res = await fetch(`${API}/news?${qs}`, { next: { revalidate: 60 } });
    if (!res.ok) return { items: [], pagination: { total: 0, totalPages: 0 } };
    const d = await res.json();
    return d.data;
  } catch { return { items: [], pagination: { total: 0, totalPages: 0 } }; }
}

async function fetchCategories() {
  try {
    const res = await fetch(`${API}/news/categories`, { next: { revalidate: 300 } });
    if (!res.ok) return [];
    const d = await res.json();
    return d.data ?? [];
  } catch { return []; }
}

export default async function BeritaPage({
  searchParams,
}: {
  searchParams: Promise<{ page?: string; category?: string }>;
}) {
  const sp = await searchParams;
  const page = parseInt(sp.page ?? "1");
  const category = sp.category ?? "";
  const [{ items, pagination }, categories] = await Promise.all([
    fetchNews(page, category),
    fetchCategories(),
  ]);
  const featured = items.find((n: NewsItem) => n.featured) ?? items[0];
  const list = items.filter((n: NewsItem) => n.id !== featured?.id);

  const thumb = (url?: string) =>
    url ? (url.startsWith("http") ? url : `${UPLOAD}${url}`) : null;

  return (
    <>
      <Topbar />
      <Navbar />
      <main style={{ background: "#f4f7fc", minHeight: "60vh" }}>
        {/* Header */}
        <div style={{ background: "linear-gradient(135deg,#08112a,#163360)", padding: "56px 24px 48px", textAlign: "center" }}>
          <div style={{ display: "inline-flex", alignItems: "center", gap: 8, background: "rgba(37,99,235,.2)", border: "1px solid rgba(37,99,235,.4)", borderRadius: 50, padding: "6px 18px", fontSize: ".77rem", fontWeight: 700, color: "#93c5fd", marginBottom: 16 }}>📰 Berita &amp; Informasi</div>
          <h1 style={{ fontFamily: "var(--font-sora,sans-serif)", fontSize: "clamp(1.8rem,4vw,2.8rem)", fontWeight: 800, color: "#fff", marginBottom: 12 }}>Berita &amp; Kegiatan FTIK</h1>
          <p style={{ color: "#93c5fd", maxWidth: 520, margin: "0 auto", lineHeight: 1.7 }}>Ikuti perkembangan terkini, prestasi, dan informasi seputar Fakultas Teknik dan Ilmu Komputer UNISMU.</p>
        </div>

        <div style={{ maxWidth: 1200, margin: "0 auto", padding: "40px 24px 80px" }}>
          {/* Category filter */}
          <div style={{ display: "flex", gap: 8, flexWrap: "wrap", marginBottom: 36 }}>
            {[{ label: "Semua", value: "" }, ...(categories as string[]).map((c: string) => ({ label: c, value: c }))].map((cat) => (
              <a key={cat.value} href={`/berita${cat.value ? `?category=${cat.value}` : ""}`}
                style={{ padding: "8px 18px", borderRadius: 50, fontSize: ".8rem", fontWeight: 600, border: "1.5px solid", borderColor: category === cat.value ? "#2563eb" : "#e8edf8", background: category === cat.value ? "#2563eb" : "#fff", color: category === cat.value ? "#fff" : "#374a7a", cursor: "pointer" }}>
                {cat.label}
              </a>
            ))}
          </div>

          {/* Featured */}
          {featured && (
            <a href={`/berita/${featured.slug}`} style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 0, background: "#fff", borderRadius: 20, overflow: "hidden", boxShadow: "0 4px 24px rgba(10,22,40,.08)", border: "1px solid #e8edf8", marginBottom: 36, textDecoration: "none" }}
              className="news-featured-link">
              {thumb(featured.thumbnail)
                ? <img src={thumb(featured.thumbnail)!} alt={featured.title} style={{ width: "100%", height: 340, objectFit: "cover" }} />
                : <div style={{ height: 340, background: "linear-gradient(135deg,#08112a,#163360)", display: "flex", alignItems: "center", justifyContent: "center", fontSize: "5rem" }}>📰</div>
              }
              <div style={{ padding: "36px 40px", display: "flex", flexDirection: "column", justifyContent: "center" }}>
                <div style={{ display: "flex", gap: 8, marginBottom: 14 }}>
                  <span style={{ padding: "4px 12px", borderRadius: 20, background: "#eff6ff", color: "#2563eb", fontSize: ".72rem", fontWeight: 700 }}>{featured.category}</span>
                  <span style={{ padding: "4px 12px", borderRadius: 20, background: "#fef3c7", color: "#92400e", fontSize: ".72rem", fontWeight: 700 }}>⭐ Unggulan</span>
                </div>
                <h2 style={{ fontFamily: "var(--font-sora,sans-serif)", fontSize: "1.5rem", fontWeight: 800, color: "#08112a", lineHeight: 1.35, marginBottom: 14 }}>{featured.title}</h2>
                {featured.excerpt && <p style={{ color: "#374a7a", lineHeight: 1.7, fontSize: ".9rem", marginBottom: 24 }}>{featured.excerpt.slice(0, 200)}...</p>}
                <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center" }}>
                  <span style={{ fontSize: ".75rem", color: "#6b7fa8" }}>👁 {featured.viewCount} · {featured.publishedAt ? new Date(featured.publishedAt).toLocaleDateString("id-ID") : ""}</span>
                  <span style={{ padding: "9px 20px", borderRadius: 9, background: "linear-gradient(135deg,#2563eb,#1b4590)", color: "#fff", fontSize: ".8rem", fontWeight: 700 }}>Baca Selengkapnya →</span>
                </div>
              </div>
            </a>
          )}

          {/* Grid */}
          {list.length > 0 ? (
            <div style={{ display: "grid", gridTemplateColumns: "repeat(3,1fr)", gap: 24 }}>
              {list.map((n: NewsItem) => (
                <a key={n.id} href={`/berita/${n.slug}`} style={{ background: "#fff", borderRadius: 16, overflow: "hidden", border: "1px solid #e8edf8", textDecoration: "none", display: "block", transition: "transform .2s, box-shadow .2s" }}>
                  {thumb(n.thumbnail)
                    ? <img src={thumb(n.thumbnail)!} alt={n.title} style={{ width: "100%", height: 180, objectFit: "cover" }} />
                    : <div style={{ width: "100%", height: 160, background: "linear-gradient(135deg,#0b1a38,#163360)", display: "flex", alignItems: "center", justifyContent: "center", fontSize: "2.5rem" }}>📰</div>
                  }
                  <div style={{ padding: "18px 20px" }}>
                    <span style={{ padding: "3px 10px", borderRadius: 20, background: "#eff6ff", color: "#2563eb", fontSize: ".68rem", fontWeight: 700 }}>{n.category}</span>
                    <h3 style={{ fontFamily: "var(--font-sora,sans-serif)", fontSize: ".95rem", fontWeight: 700, color: "#08112a", lineHeight: 1.4, margin: "10px 0 8px" }}>{n.title.slice(0,90)}{n.title.length > 90 ? "..." : ""}</h3>
                    {n.excerpt && <p style={{ fontSize: ".8rem", color: "#374a7a", lineHeight: 1.6, marginBottom: 12 }}>{n.excerpt.slice(0,120)}...</p>}
                    <div style={{ fontSize: ".72rem", color: "#6b7fa8", display: "flex", justifyContent: "space-between" }}>
                      <span>{n.publishedAt ? new Date(n.publishedAt).toLocaleDateString("id-ID") : ""}</span>
                      <span>👁 {n.viewCount}</span>
                    </div>
                  </div>
                </a>
              ))}
            </div>
          ) : (
            <div style={{ textAlign: "center", padding: "60px", color: "#6b7fa8" }}>
              <div style={{ fontSize: "3rem", marginBottom: 12 }}>📭</div>
              <p>Belum ada berita{category ? ` dalam kategori "${category}"` : ""} yang dipublikasikan.</p>
            </div>
          )}

          {/* Pagination */}
          {pagination && pagination.totalPages > 1 && (
            <div style={{ display: "flex", justifyContent: "center", gap: 6, marginTop: 40 }}>
              {Array.from({ length: pagination.totalPages }, (_, i) => i + 1).map((p) => (
                <a key={p} href={`/berita?page=${p}${category ? `&category=${category}` : ""}`}
                  style={{ width: 38, height: 38, display: "flex", alignItems: "center", justifyContent: "center", borderRadius: 8, border: "1.5px solid", borderColor: p === page ? "#2563eb" : "#e8edf8", background: p === page ? "#2563eb" : "#fff", color: p === page ? "#fff" : "#374a7a", fontWeight: 600, fontSize: ".85rem" }}>
                  {p}
                </a>
              ))}
            </div>
          )}
        </div>
      </main>
      <style>{`@media(max-width:768px){.news-featured-link{grid-template-columns:1fr!important}}`}</style>
      <Footer />
    </>
  );
}
