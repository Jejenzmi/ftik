"use client";
import { useState, useEffect } from "react";
import { galleryApi } from "../../lib/api";
import { useLang } from "../context/LanguageContext";

interface GalleryItem { id: number; title: string; imageUrl: string; category: string; }

const FALLBACK_GALLERY = [
  { id: 1, title: "Lab Komputer", imageUrl: "", category: "Laboratorium" },
  { id: 2, title: "Seminar Nasional", imageUrl: "", category: "Kegiatan" },
  { id: 3, title: "Prestasi Mahasiswa", imageUrl: "", category: "Prestasi" },
  { id: 4, title: "Lab Mesin", imageUrl: "", category: "Laboratorium" },
  { id: 5, title: "Wisuda 2024", imageUrl: "", category: "Kegiatan" },
];

const EMOJI_MAP: Record<string, string> = {
  "Laboratorium": "🖥️", "Kegiatan": "👥", "Prestasi": "🏆",
  "Seminar": "🎤", "Wisuda": "🎓", "Kampus": "🏫",
};
const BG_LIST = [
  "linear-gradient(135deg,#1e3a5f,#0d2137)",
  "linear-gradient(135deg,#1a3a6b,#0a1628)",
  "linear-gradient(135deg,#0d2137,#132850)",
  "linear-gradient(135deg,#132850,#1e4d9b)",
  "linear-gradient(135deg,#0a1628,#1a3a6b)",
];

const UPLOAD_URL = process.env.NEXT_PUBLIC_UPLOAD_URL || "http://localhost:5000";

export function GallerySection() {
  const { t } = useLang();
  const [items, setItems] = useState<GalleryItem[]>(FALLBACK_GALLERY);

  useEffect(() => {
    galleryApi.list({ limit: "8" }).then(res => {
      if (res.success && (res.data as { items: GalleryItem[] })?.items?.length > 0) {
        setItems((res.data as { items: GalleryItem[] }).items);
      }
    }).catch(() => {});
  }, []);

  return (
    <section style={{ background: "var(--navy)", padding: "80px 24px" }}>
      <div style={{ maxWidth: 1300, margin: "0 auto" }}>
        <div style={{ display: "flex", alignItems: "flex-end", justifyContent: "space-between", flexWrap: "wrap", gap: 16, marginBottom: 36 }}>
          <div>
            <div style={{ display: "flex", alignItems: "center", gap: 10, marginBottom: 8 }}>
              <span style={{ display: "block", width: 28, height: 2, background: "var(--sky)", borderRadius: 2 }} />
              <span style={{ fontSize: "0.73rem", fontWeight: 700, letterSpacing: "2px", textTransform: "uppercase" as const, color: "var(--sky)" }}>{t("gallery.eyebrow")}</span>
            </div>
            <h2 style={{ fontFamily: "var(--font-sora,sans-serif)", fontSize: "clamp(1.5rem,3vw,2.2rem)", fontWeight: 800, color: "#fff" }}>{t("gallery.title")}</h2>
          </div>
          <a href="/galeri" style={{ fontSize: "0.8rem", color: "var(--sky-light)", fontWeight: 600, textDecoration: "none" }}>{t("gallery.all")} →</a>
        </div>

        <div style={{ display: "grid", gridTemplateColumns: "repeat(5, 1fr)", gap: 14 }} className="gallery-grid">
          {items.slice(0, 5).map((item, i) => (
            <div key={item.id}
              style={{ borderRadius: 16, overflow: "hidden", background: BG_LIST[i % BG_LIST.length], aspectRatio: "1", position: "relative", cursor: "pointer", transition: "transform .2s" }}
              onMouseEnter={e => (e.currentTarget as HTMLElement).style.transform = "scale(1.04)"}
              onMouseLeave={e => (e.currentTarget as HTMLElement).style.transform = "scale(1)"}>
              {item.imageUrl ? (
                <img src={item.imageUrl.startsWith("http") ? item.imageUrl : `${UPLOAD_URL}${item.imageUrl}`}
                  alt={item.title} style={{ width: "100%", height: "100%", objectFit: "cover", position: "absolute", inset: 0 }}
                  onError={(e) => { (e.currentTarget as HTMLImageElement).style.display = "none"; }} />
              ) : null}
              <div style={{ position: "absolute", inset: 0, background: "linear-gradient(to top, rgba(0,0,0,0.6) 0%, transparent 60%)" }} />
              <div style={{ position: "absolute", top: "50%", left: "50%", transform: "translate(-50%,-60%)", fontSize: "2.5rem" }}>
                {EMOJI_MAP[item.category] || "🖼️"}
              </div>
              <div style={{ position: "absolute", bottom: 14, left: 14, right: 14 }}>
                <div style={{ fontSize: "0.8rem", fontWeight: 700, color: "#fff" }}>{item.title}</div>
                <div style={{ fontSize: "0.66rem", color: "rgba(255,255,255,0.6)", marginTop: 2 }}>{item.category}</div>
              </div>
            </div>
          ))}
        </div>
      </div>
      <style>{`@media(max-width:900px){.gallery-grid{grid-template-columns:repeat(3,1fr)!important}} @media(max-width:600px){.gallery-grid{grid-template-columns:repeat(2,1fr)!important}}`}</style>
    </section>
  );
}

// ─── Partners Ticker ──────────────────────────────────────────────────────────
export function PartnersSection() {
  const { t } = useLang();
  const partners = ["Kemendikbud RI", "LLDIKTI Wil. IV", "BAN-PT", "DIKTI", "APTIKOM", "Kemenperin", "BRIN", "BPPT", "Huawei Indonesia", "Microsoft IDN", "Google Dev", "IBM Indonesia"];

  return (
    <div style={{ background: "var(--off-white)", borderTop: "1px solid var(--gray-100)", borderBottom: "1px solid var(--gray-100)", overflow: "hidden", padding: "20px 0" }}>
      <div style={{ display: "flex", alignItems: "center", gap: 32, animation: "ticker 30s linear infinite", whiteSpace: "nowrap" as const }}>
        {[...partners, ...partners].map((p, i) => (
          <div key={i} style={{ display: "flex", alignItems: "center", gap: 10, flexShrink: 0 }}>
            <div style={{ width: 32, height: 32, borderRadius: 8, background: "linear-gradient(135deg,var(--sky),var(--blue-acc))", display: "flex", alignItems: "center", justifyContent: "center", color: "#fff", fontSize: "0.65rem", fontWeight: 800 }}>
              {p.slice(0, 2).toUpperCase()}
            </div>
            <span style={{ fontSize: "0.82rem", fontWeight: 600, color: "var(--navy)", letterSpacing: "0.3px" }}>{p}</span>
            <span style={{ color: "var(--sky)", margin: "0 8px", fontSize: "0.9rem" }}>•</span>
          </div>
        ))}
      </div>
      <style>{`@keyframes ticker{0%{transform:translateX(0)}100%{transform:translateX(-50%)}}`}</style>
    </div>
  );
}

// ─── Testimonials ─────────────────────────────────────────────────────────────
export function TestimonialsSection() {
  const { lang, t } = useLang();
  const testimonials = {
    id: [
      { name: "Rizky Pratama", role: "Alumni Sistem Informasi 2022", text: "FTIK UNISMU memberikan ilmu praktis dan koneksi industri yang sangat membantu karir saya. Sekarang saya bekerja di perusahaan teknologi nasional.", company: "PT. Telkom Indonesia" },
      { name: "Siti Nurhaliza", role: "Mahasiswi Teknik Elektro 2021", text: "Laboratorium yang lengkap dan dosen pembimbing yang berdedikasi membuat proses belajar jadi sangat menyenangkan dan efektif.", company: "Mahasiswa Aktif" },
      { name: "Ahmad Kurniawan", role: "Alumni Teknik Mesin 2020", text: "Program magang yang difasilitasi kampus membuka pintu kerja bagi saya jauh sebelum lulus. Networking alumni sangat aktif dan supportif.", company: "PT. Dirgantara Indonesia" },
    ],
    en: [
      { name: "Rizky Pratama", role: "Information Systems Alumni 2022", text: "FTIK UNISMU provided practical knowledge and industry connections that greatly helped my career. I now work at a national tech company.", company: "PT. Telkom Indonesia" },
      { name: "Siti Nurhaliza", role: "Electrical Engineering Student 2021", text: "Complete laboratories and dedicated advisors make learning very enjoyable and effective.", company: "Active Student" },
      { name: "Ahmad Kurniawan", role: "Mechanical Engineering Alumni 2020", text: "The internship program facilitated by the campus opened career doors for me well before graduation.", company: "PT. Dirgantara Indonesia" },
    ],
  };
  const items = testimonials[lang];

  return (
    <section style={{ background: "#fff", padding: "80px 24px" }}>
      <div style={{ maxWidth: 1300, margin: "0 auto" }}>
        <div style={{ textAlign: "center", marginBottom: 48 }}>
          <div style={{ display: "flex", alignItems: "center", justifyContent: "center", gap: 10, marginBottom: 10 }}>
            <span style={{ display: "block", width: 28, height: 2, background: "var(--sky)", borderRadius: 2 }} />
            <span style={{ fontSize: "0.73rem", fontWeight: 700, letterSpacing: "2px", textTransform: "uppercase" as const, color: "var(--sky)" }}>{t("testimonials.eyebrow")}</span>
            <span style={{ display: "block", width: 28, height: 2, background: "var(--sky)", borderRadius: 2 }} />
          </div>
          <h2 style={{ fontFamily: "var(--font-sora,sans-serif)", fontSize: "clamp(1.5rem,3vw,2.2rem)", fontWeight: 800, color: "var(--navy)" }}>{t("testimonials.title")}</h2>
        </div>
        <div style={{ display: "grid", gridTemplateColumns: "repeat(3,1fr)", gap: 24 }} className="testi-grid">
          {items.map((t, i) => (
            <div key={i} style={{ background: "var(--off-white)", borderRadius: 20, padding: "28px 24px", border: "1px solid var(--gray-100)", position: "relative" }}>
              <div style={{ fontSize: "3rem", color: "var(--sky)", opacity: 0.2, lineHeight: 1, marginBottom: -8, fontFamily: "Georgia,serif" }}>"</div>
              <p style={{ fontSize: "0.88rem", color: "var(--gray-500)", lineHeight: 1.75, marginBottom: 24 }}>{t.text}</p>
              <div style={{ display: "flex", alignItems: "center", gap: 12 }}>
                <div style={{ width: 44, height: 44, borderRadius: "50%", background: `hsl(${220 + i * 30},60%,35%)`, display: "flex", alignItems: "center", justifyContent: "center", color: "#fff", fontWeight: 800, fontSize: "0.9rem", flexShrink: 0 }}>
                  {t.name.charAt(0)}
                </div>
                <div>
                  <div style={{ fontWeight: 700, color: "var(--navy)", fontSize: "0.88rem" }}>{t.name}</div>
                  <div style={{ fontSize: "0.72rem", color: "var(--sky)", fontWeight: 600 }}>{t.role}</div>
                  <div style={{ fontSize: "0.68rem", color: "var(--gray-500)" }}>{t.company}</div>
                </div>
              </div>
            </div>
          ))}
        </div>
      </div>
      <style>{`@media(max-width:900px){.testi-grid{grid-template-columns:1fr!important}}`}</style>
    </section>
  );
}
