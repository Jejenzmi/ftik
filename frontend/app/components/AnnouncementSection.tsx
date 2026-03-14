"use client";
import { useState, useEffect } from "react";
import { announcementApi } from "../../lib/api";
import { useLang } from "../context/LanguageContext";

interface Ann { id: number; title: string; titleEn?: string; content: string; category: string; priority: string; createdAt: string; endDate?: string; }

export default function AnnouncementSection() {
  const { lang } = useLang();
  const [items, setItems] = useState<Ann[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    announcementApi.list({ status: "ACTIVE", limit: "8" }).then(res => {
      if (res.success && (res.data as { items: Ann[] })?.items) setItems((res.data as { items: Ann[] }).items);
      setLoading(false);
    });
  }, []);

  const priColor = (p: string) => p === "HIGH" ? "#fee2e2" : p === "NORMAL" ? "#eff6ff" : "#f0fdf4";
  const priText  = (p: string) => p === "HIGH" ? "#991b1b" : p === "NORMAL" ? "#1e40af" : "#166534";
  const priLabel = (p: string) => p === "HIGH" ? "🔴 Penting" : p === "NORMAL" ? "🔵 Informasi" : "🟢 Umum";

  return (
    <section id="announcements" style={{ padding: "80px 0", background: "#fff" }}>
      <div style={{ maxWidth: 1280, margin: "0 auto", padding: "0 32px" }}>
        <div style={{ display: "grid", gridTemplateColumns: "2fr 1fr", gap: 40, alignItems: "start" }} className="ann-grid">

          {/* Main announcements */}
          <div>
            <div style={{ display: "inline-flex", alignItems: "center", gap: 8, background: "rgba(245,158,11,0.1)", borderRadius: 20, padding: "6px 18px", fontSize: "0.78rem", fontWeight: 700, color: "#d97706", letterSpacing: "1px", textTransform: "uppercase", marginBottom: 16 }}>
              📣 Pengumuman
            </div>
            <h2 style={{ fontFamily: "'Sora',sans-serif", fontSize: "clamp(1.5rem, 2.5vw, 2rem)", fontWeight: 800, color: "#08112a", marginBottom: 28 }}>
              {lang === "en" ? "Latest Announcements" : "Pengumuman Terkini"}
            </h2>

            {loading ? (
              <div style={{ textAlign: "center", padding: "40px", color: "#6b7fa8" }}>⏳ Memuat pengumuman...</div>
            ) : items.length === 0 ? (
              <div style={{ textAlign: "center", padding: "40px", color: "#6b7fa8" }}>Belum ada pengumuman aktif.</div>
            ) : (
              <div style={{ display: "flex", flexDirection: "column", gap: 14 }}>
                {items.slice(0, 5).map(item => (
                  <div key={item.id} style={{ display: "flex", gap: 16, padding: "18px 20px", background: "#fafbff", borderRadius: 14, border: "1px solid #e8edf8" }}>
                    <div style={{ width: 44, height: 44, borderRadius: 12, background: priColor(item.priority), display: "flex", alignItems: "center", justifyContent: "center", fontSize: "1.1rem", flexShrink: 0 }}>
                      {item.priority === "HIGH" ? "❗" : item.priority === "NORMAL" ? "ℹ️" : "✅"}
                    </div>
                    <div style={{ flex: 1, minWidth: 0 }}>
                      <div style={{ display: "flex", gap: 8, marginBottom: 4 }}>
                        <span style={{ padding: "2px 8px", borderRadius: 6, background: priColor(item.priority), color: priText(item.priority), fontSize: "0.65rem", fontWeight: 700 }}>{priLabel(item.priority)}</span>
                        <span style={{ padding: "2px 8px", borderRadius: 6, background: "#f0f4ff", color: "#374a7a", fontSize: "0.65rem", fontWeight: 600 }}>{item.category}</span>
                      </div>
                      <h4 style={{ fontWeight: 700, color: "#0b1a38", fontSize: "0.9rem", margin: "0 0 4px" }}>{lang === "en" && item.titleEn ? item.titleEn : item.title}</h4>
                      <p style={{ fontSize: "0.77rem", color: "#374a7a", margin: 0, overflow: "hidden", textOverflow: "ellipsis", display: "-webkit-box", WebkitLineClamp: 2, WebkitBoxOrient: "vertical" }}>{item.content}</p>
                      <div style={{ fontSize: "0.68rem", color: "#6b7fa8", marginTop: 4 }}>
                        {new Date(item.createdAt).toLocaleDateString("id-ID")}
                        {item.endDate && ` · Berakhir: ${new Date(item.endDate).toLocaleDateString("id-ID")}`}
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>

          {/* Sidebar PMB */}
          <div>
            <div style={{ background: "linear-gradient(135deg,#08112a,#163360)", borderRadius: 20, padding: "28px 24px", color: "#fff", marginBottom: 20 }}>
              <div style={{ fontSize: "2.5rem", marginBottom: 12 }}>⭐</div>
              <h3 style={{ fontFamily: "'Sora',sans-serif", fontSize: "1.2rem", fontWeight: 800, marginBottom: 8 }}>PMB 2025/2026</h3>
              <p style={{ fontSize: "0.82rem", color: "#93b4f0", lineHeight: 1.6, marginBottom: 20 }}>
                Penerimaan Mahasiswa Baru FTIK UNISMU Tahun Akademik 2025/2026 sudah dibuka! Tersedia beasiswa prestasi dan bantuan biaya kuliah.
              </p>
              {[["🗓", "Registrasi", "Feb — Sep 2025"], ["💡", "Beasiswa", "Hingga 100%"], ["🎓", "Program", "S1 · 3 Prodi"]].map(([icon, label, val]) => (
                <div key={label} style={{ display: "flex", alignItems: "center", gap: 10, marginBottom: 10, background: "rgba(255,255,255,0.08)", borderRadius: 9, padding: "8px 12px" }}>
                  <span>{icon}</span>
                  <div>
                    <div style={{ fontSize: "0.65rem", color: "#93b4f0", fontWeight: 600, textTransform: "uppercase" }}>{label}</div>
                    <div style={{ fontSize: "0.82rem", fontWeight: 700 }}>{val}</div>
                  </div>
                </div>
              ))}
              <a href="https://pmb.unismu.ac.id" target="_blank" style={{ display: "block", width: "100%", padding: "12px", borderRadius: 11, background: "linear-gradient(135deg,#f59e0b,#d97706)", color: "#fff", textDecoration: "none", fontWeight: 800, fontSize: "0.88rem", textAlign: "center", marginTop: 16 }}>
                Daftar Sekarang →
              </a>
            </div>

            {/* Quick links */}
            <div style={{ background: "#f8faff", borderRadius: 16, padding: "20px", border: "1px solid #e8edf8" }}>
              <div style={{ fontWeight: 800, color: "#0b1a38", marginBottom: 14, fontSize: "0.88rem" }}>🔗 Tautan Penting</div>
              {[["🎓 Sistem Akademik (SIAKAD)", "#"], ["📚 Repository", "#"], ["📅 Kalender Akademik", "#"], ["📋 Jadwal Kuliah", "#"]].map(([label, href]) => (
                <a key={label} href={href} style={{ display: "block", padding: "9px 0", borderBottom: "1px solid #e8edf8", color: "#163360", textDecoration: "none", fontSize: "0.82rem", fontWeight: 600 }}
                  onMouseEnter={e => (e.currentTarget.style.color = "#2563eb")}
                  onMouseLeave={e => (e.currentTarget.style.color = "#163360")}>
                  {label}
                </a>
              ))}
            </div>
          </div>
        </div>
      </div>
      <style>{`@media(max-width:900px){.ann-grid{grid-template-columns:1fr!important}}`}</style>
    </section>
  );
}
