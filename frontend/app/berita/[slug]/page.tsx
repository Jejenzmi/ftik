import type { Metadata } from "next";
import { notFound } from "next/navigation";
import Navbar from "../../components/Navbar";
import Footer from "../../components/Footer";
import Topbar from "../../components/Topbar";
import ShareButtons from "../../components/ShareButtons";

const API = process.env.NEXT_PUBLIC_API_URL || "http://localhost:5000/api";
const UPLOAD = process.env.NEXT_PUBLIC_UPLOAD_URL || "http://localhost:5000";

async function getNews(slug: string) {
  try {
    const res = await fetch(`${API}/news/${slug}`, { next: { revalidate: 60 } });
    if (!res.ok) return null;
    const data = await res.json();
    return data.success ? data.data : null;
  } catch { return null; }
}

async function getRelated(category: string, excludeSlug: string) {
  try {
    const res = await fetch(`${API}/news?status=PUBLISH&category=${encodeURIComponent(category)}&limit=4`, { next: { revalidate: 300 } });
    if (!res.ok) return [];
    const data = await res.json();
    return (data.data?.items ?? []).filter((n: { slug: string }) => n.slug !== excludeSlug).slice(0, 3);
  } catch { return []; }
}

export async function generateMetadata({ params }: { params: Promise<{ slug: string }> }): Promise<Metadata> {
  const { slug } = await params;
  const news = await getNews(slug);
  if (!news) return { title: "Berita Tidak Ditemukan" };
  return {
    title: news.title,
    description: news.excerpt || news.title,
    openGraph: {
      title: news.title,
      description: news.excerpt || "",
      images: news.thumbnail ? [{ url: news.thumbnail }] : [],
      type: "article",
      publishedTime: news.publishedAt,
    },
  };
}

export default async function NewsDetailPage({ params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params;
  const [news, related] = await Promise.all([getNews(slug), getNews(slug).then(n => n ? getRelated(n.category, slug) : [])]);
  if (!news) notFound();

  const thumb = news.thumbnail
    ? (news.thumbnail.startsWith("http") ? news.thumbnail : `${UPLOAD}${news.thumbnail}`)
    : null;

  return (
    <>
      <Topbar />
      <Navbar />
      <main style={{ background: "#f4f7fc", minHeight: "60vh", padding: "48px 24px 80px" }}>
        <div style={{ maxWidth: 900, margin: "0 auto" }}>
          {/* Breadcrumb */}
          <div style={{ fontSize: ".78rem", color: "#6b7fa8", marginBottom: 24, display: "flex", gap: 6, alignItems: "center" }}>
            <a href="/" style={{ color: "#2563eb" }}>Beranda</a> › <a href="/berita" style={{ color: "#2563eb" }}>Berita</a> › <span style={{ color: "#374a7a" }}>{news.category}</span>
          </div>

          <article style={{ background: "#fff", borderRadius: 20, overflow: "hidden", boxShadow: "0 4px 32px rgba(10,22,40,.08)", border: "1px solid #e8edf8" }}>
            {/* Thumbnail */}
            {thumb ? (
              <img src={thumb} alt={news.title} style={{ width: "100%", height: 380, objectFit: "cover" }} />
            ) : (
              <div style={{ width: "100%", height: 280, background: "linear-gradient(135deg,#08112a,#163360)", display: "flex", alignItems: "center", justifyContent: "center", fontSize: "5rem" }}>📰</div>
            )}

            <div style={{ padding: "36px 44px 44px" }}>
              {/* Meta badges */}
              <div style={{ display: "flex", gap: 8, flexWrap: "wrap", marginBottom: 18 }}>
                <span style={{ padding: "4px 14px", borderRadius: 20, background: "#eff6ff", color: "#2563eb", fontSize: ".75rem", fontWeight: 700 }}>{news.category}</span>
                {news.featured && <span style={{ padding: "4px 14px", borderRadius: 20, background: "#fef3c7", color: "#92400e", fontSize: ".75rem", fontWeight: 700 }}>⭐ Unggulan</span>}
              </div>

              <h1 style={{ fontFamily: "var(--font-sora,sans-serif)", fontSize: "clamp(1.5rem,3vw,2.1rem)", fontWeight: 800, color: "#08112a", lineHeight: 1.3, marginBottom: 16 }}>{news.title}</h1>

              {/* Author + date + views */}
              <div style={{ display: "flex", alignItems: "center", gap: 16, padding: "14px 0", borderTop: "1px solid #e8edf8", borderBottom: "1px solid #e8edf8", marginBottom: 32, flexWrap: "wrap" }}>
                <div style={{ display: "flex", alignItems: "center", gap: 8 }}>
                  <div style={{ width: 34, height: 34, borderRadius: "50%", background: "linear-gradient(135deg,#2563eb,#1b4590)", display: "flex", alignItems: "center", justifyContent: "center", color: "#fff", fontSize: ".8rem", fontWeight: 700 }}>
                    {news.author?.fullName?.charAt(0) ?? "A"}
                  </div>
                  <div>
                    <div style={{ fontSize: ".8rem", fontWeight: 700, color: "#0b1a38" }}>{news.author?.fullName ?? "Admin FTIK"}</div>
                    <div style={{ fontSize: ".7rem", color: "#6b7fa8" }}>Penulis</div>
                  </div>
                </div>
                <div style={{ fontSize: ".78rem", color: "#6b7fa8", marginLeft: "auto", display: "flex", gap: 16 }}>
                  <span>📅 {news.publishedAt ? new Date(news.publishedAt).toLocaleDateString("id-ID", { day:"numeric", month:"long", year:"numeric" }) : "-"}</span>
                  <span>👁 {(news.viewCount || 0).toLocaleString("id-ID")} Dilihat</span>
                </div>
              </div>

              {/* Excerpt */}
              {news.excerpt && (
                <p style={{ fontSize: "1rem", color: "#374a7a", lineHeight: 1.8, fontWeight: 500, fontStyle: "italic", padding: "16px 20px", background: "#f8faff", borderLeft: "4px solid #2563eb", borderRadius: "0 8px 8px 0", marginBottom: 28 }}>{news.excerpt}</p>
              )}

              {/* Content */}
              <div
                style={{ fontSize: ".95rem", color: "#374a7a", lineHeight: 1.85 }}
                dangerouslySetInnerHTML={{ __html: news.content || "<p>Konten tidak tersedia.</p>" }}
              />

              {/* Tags */}
              {news.tags && (
                <div style={{ marginTop: 32, paddingTop: 20, borderTop: "1px solid #e8edf8" }}>
                  <span style={{ fontSize: ".75rem", fontWeight: 600, color: "#6b7fa8", marginRight: 8 }}>Tag:</span>
                  {news.tags.split(",").map((tag: string) => (
                    <span key={tag} style={{ display: "inline-block", padding: "3px 10px", borderRadius: 20, background: "#f0f4ff", color: "#374a7a", fontSize: ".72rem", marginRight: 6, marginBottom: 4 }}>#{tag.trim()}</span>
                  ))}
                </div>
              )}

              <ShareButtons title={news.title} />
            </div>
          </article>

          {/* Related news */}
          {related.length > 0 && (
            <div style={{ marginTop: 48 }}>
              <h2 style={{ fontFamily: "var(--font-sora,sans-serif)", fontSize: "1.2rem", fontWeight: 800, color: "#08112a", marginBottom: 20 }}>📰 Berita Terkait</h2>
              <div style={{ display: "grid", gridTemplateColumns: "repeat(3,1fr)", gap: 20 }}>
                {related.map((n: { id: number; slug: string; thumbnail: string; title: string; category: string; publishedAt: string; viewCount: number }) => (
                  <a key={n.id} href={`/berita/${n.slug}`} style={{ background: "#fff", borderRadius: 14, overflow: "hidden", border: "1px solid #e8edf8", textDecoration: "none", display: "block", transition: "transform .18s, box-shadow .18s" }}>
                    {n.thumbnail
                      ? <img src={n.thumbnail.startsWith("http") ? n.thumbnail : `${UPLOAD}${n.thumbnail}`} alt={n.title} style={{ width: "100%", height: 140, objectFit: "cover" }} />
                      : <div style={{ width: "100%", height: 120, background: "linear-gradient(135deg,#08112a,#163360)", display: "flex", alignItems: "center", justifyContent: "center", fontSize: "2rem" }}>📰</div>
                    }
                    <div style={{ padding: "14px 16px" }}>
                      <span style={{ fontSize: ".68rem", fontWeight: 700, color: "#2563eb", background: "#eff6ff", padding: "2px 8px", borderRadius: 6 }}>{n.category}</span>
                      <div style={{ fontWeight: 700, color: "#08112a", fontSize: ".85rem", marginTop: 8, lineHeight: 1.4 }}>{n.title.slice(0, 80)}{n.title.length > 80 ? "..." : ""}</div>
                      <div style={{ fontSize: ".7rem", color: "#6b7fa8", marginTop: 6 }}>
                        {n.publishedAt ? new Date(n.publishedAt).toLocaleDateString("id-ID") : ""} · 👁 {n.viewCount}
                      </div>
                    </div>
                  </a>
                ))}
              </div>
            </div>
          )}

          <div style={{ marginTop: 32, textAlign: "center" }}>
            <a href="/berita" style={{ display: "inline-flex", alignItems: "center", gap: 8, padding: "12px 28px", borderRadius: 10, border: "1.5px solid #1b4590", color: "#1b4590", fontWeight: 700, fontSize: ".88rem" }}>← Kembali ke Daftar Berita</a>
          </div>
        </div>
      </main>
      <Footer />
    </>
  );
}
