"use client";
import { useEffect, useState } from "react";
import { StatCard, Card } from "./components/UI";
import { Badge } from "./components/UI";
import { dashboardApi } from "../../lib/api";

interface Stats {
  news: { total: number; published: number; draft: number };
  announcements: { total: number; active: number };
  media: { total: number; totalSize: number };
  pageViews: { today: number; thisMonth: number };
  recentNews: { id: number; title: string; status: string; createdAt: string; viewCount: number }[];
  recentActivity: { id: number; action: string; description: string; createdAt: string; user: { fullName: string } }[];
}

export default function AdminDashboard() {
  const [stats, setStats] = useState<Stats | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    dashboardApi.stats().then(res => {
      if (res.success) setStats(res.data as Stats);
      setLoading(false);
    });
  }, []);

  const fmtSize = (b: number) => b > 1048576 ? `${(b/1048576).toFixed(1)} MB` : `${(b/1024).toFixed(0)} KB`;

  return (
    <div>
      {/* Welcome banner */}
      <div style={{ background: "linear-gradient(135deg,#08112a 0%,#163360 60%,#1b4590 100%)", borderRadius: 20, padding: "28px 32px", marginBottom: 28, position: "relative", overflow: "hidden" }}>
        <div style={{ position: "absolute", top: -40, right: -40, width: 220, height: 220, borderRadius: "50%", background: "rgba(37,99,235,0.15)" }} />
        <div style={{ position: "relative", zIndex: 1 }}>
          <div style={{ fontSize: "0.72rem", color: "#93b4f0", fontWeight: 600, letterSpacing: "2px", textTransform: "uppercase", marginBottom: 6 }}>Selamat Datang</div>
          <h1 style={{ fontFamily: "'Sora',sans-serif", fontSize: "1.6rem", fontWeight: 800, color: "#fff", marginBottom: 8 }}>Admin Panel FTIK UNISMU 👋</h1>
          <p style={{ color: "#93b4f0", fontSize: "0.87rem", maxWidth: 500 }}>Kelola seluruh konten website FTIK dari satu dashboard terpusat.</p>
          <div style={{ display: "flex", gap: 12, marginTop: 18 }}>
            <a href="/admin/news" style={{ background: "rgba(255,255,255,0.12)", color: "#fff", padding: "8px 18px", borderRadius: 9, fontSize: "0.8rem", fontWeight: 600, textDecoration: "none", border: "1px solid rgba(255,255,255,0.2)" }}>📰 Tambah Berita</a>
            <a href="/admin/media" style={{ background: "rgba(245,158,11,0.18)", color: "#fbbf24", padding: "8px 18px", borderRadius: 9, fontSize: "0.8rem", fontWeight: 600, textDecoration: "none", border: "1px solid rgba(245,158,11,0.3)" }}>🖼️ Upload Media</a>
          </div>
        </div>
      </div>

      {loading ? (
        <div style={{ textAlign: "center", padding: "60px 0", color: "#6b7fa8" }}>
          <div style={{ fontSize: "2.5rem", marginBottom: 12 }}>⏳</div>
          <div style={{ fontWeight: 600 }}>Memuat data dari server...</div>
        </div>
      ) : (
        <>
          {/* Stats Grid */}
          <div style={{ display: "grid", gridTemplateColumns: "repeat(4, 1fr)", gap: 20, marginBottom: 28 }} className="stats-grid">
            <StatCard icon="📰" label="Total Berita" value={String(stats?.news.total ?? 0)} change={`${stats?.news.published ?? 0} publish`} color="#2563eb" />
            <StatCard icon="📣" label="Pengumuman Aktif" value={String(stats?.announcements.active ?? 0)} color="#10b981" />
            <StatCard icon="🖼️" label="File Media" value={String(stats?.media.total ?? 0)} change={fmtSize(stats?.media.totalSize ?? 0)} color="#f59e0b" />
            <StatCard icon="👀" label="Kunjungan Hari Ini" value={String(stats?.pageViews.today ?? 0)} color="#8b5cf6" />
          </div>

          {/* 2-col layout */}
          <div style={{ display: "grid", gridTemplateColumns: "1fr 360px", gap: 24, marginBottom: 24 }} className="dash-grid">
            <Card title="📰 Berita Terbaru" action={<a href="/admin/news" style={{ fontSize: "0.76rem", color: "#2563eb", fontWeight: 600, textDecoration: "none" }}>Lihat Semua →</a>}>
              <table style={{ width: "100%", borderCollapse: "collapse", fontSize: "0.83rem" }}>
                <thead><tr style={{ background: "#f8faff", borderBottom: "1px solid #e8edf8" }}>
                  {["Judul","Status","Views"].map(h => <th key={h} style={{ padding: "9px 14px", textAlign: "left", fontSize: "0.72rem", fontWeight: 700, color: "#374a7a", textTransform: "uppercase" }}>{h}</th>)}
                </tr></thead>
                <tbody>
                  {(stats?.recentNews ?? []).map(n => (
                    <tr key={n.id} style={{ borderBottom: "1px solid #f0f4ff" }}>
                      <td style={{ padding: "11px 14px", color: "#0b1a38", fontWeight: 500, maxWidth: 240, overflow: "hidden", textOverflow: "ellipsis", whiteSpace: "nowrap" }}>{n.title}</td>
                      <td style={{ padding: "11px 14px" }}><Badge color={n.status === "PUBLISH" ? "green" : "yellow"}>{n.status}</Badge></td>
                      <td style={{ padding: "11px 14px", color: "#6b7fa8", fontSize: "0.77rem" }}>{n.viewCount} 👁</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </Card>

            <Card title="🕐 Aktivitas Terkini">
              {(stats?.recentActivity ?? []).slice(0, 8).map((a, i) => (
                <div key={a.id} style={{ padding: "11px 0", borderBottom: i < 7 ? "1px solid #f0f4ff" : "none" }}>
                  <div style={{ fontSize: "0.79rem", color: "#163360", fontWeight: 500, lineHeight: 1.4 }}>{a.action} — {a.description?.slice(0,60)}</div>
                  <div style={{ fontSize: "0.68rem", color: "#6b7fa8", marginTop: 2 }}>{a.user?.fullName} · {new Date(a.createdAt).toLocaleString("id-ID")}</div>
                </div>
              ))}
              {!stats?.recentActivity?.length && <div style={{ color: "#6b7fa8", textAlign: "center", padding: 24 }}>Belum ada aktivitas</div>}
            </Card>
          </div>

          {/* Quick access */}
          <div style={{ display: "grid", gridTemplateColumns: "repeat(6, 1fr)", gap: 14 }} className="quick-grid">
            {[
              { icon: "📰", label: "Berita Baru", href: "/admin/news" },
              { icon: "📣", label: "Pengumuman", href: "/admin/announcements" },
              { icon: "🖼️", label: "Upload Media", href: "/admin/media" },
              { icon: "☰", label: "Kelola Menu", href: "/admin/menu" },
              { icon: "🔗", label: "Hyperlink", href: "/admin/links" },
              { icon: "⚙️", label: "Pengaturan", href: "/admin/settings" },
            ].map(q => (
              <a key={q.label} href={q.href} style={{ background: "#fff", borderRadius: 14, padding: "18px 12px", textAlign: "center", border: "1px solid #e8edf8", textDecoration: "none", transition: "all .2s", boxShadow: "0 2px 10px rgba(10,22,40,0.05)", display: "block" }}
                onMouseEnter={e => { (e.currentTarget as HTMLElement).style.borderColor = "#2563eb"; (e.currentTarget as HTMLElement).style.transform = "translateY(-3px)"; }}
                onMouseLeave={e => { (e.currentTarget as HTMLElement).style.borderColor = "#e8edf8"; (e.currentTarget as HTMLElement).style.transform = "translateY(0)"; }}>
                <div style={{ fontSize: "1.8rem", marginBottom: 8 }}>{q.icon}</div>
                <div style={{ fontSize: "0.75rem", fontWeight: 600, color: "#163360" }}>{q.label}</div>
              </a>
            ))}
          </div>
        </>
      )}
      <style>{`
        @media(max-width:1100px){.stats-grid{grid-template-columns:repeat(2,1fr)!important}}
        @media(max-width:900px){.dash-grid{grid-template-columns:1fr!important}}
        @media(max-width:900px){.quick-grid{grid-template-columns:repeat(3,1fr)!important}}
      `}</style>
    </div>
  );
}
