"use client";
import { useEffect, useState } from "react";
import { settingsApi } from "../../lib/api";
import { useLang } from "../context/LanguageContext";

const UPLOAD_URL = process.env.NEXT_PUBLIC_UPLOAD_URL || "http://localhost:5000";

interface DeanData {
  dean_name: string; dean_title: string; dean_photo?: string;
  dean_foreword_id: string; dean_foreword_en: string;
  site_email: string; site_phone: string;
}

const FALLBACK: DeanData = {
  dean_name: "Prof. Dr. H. Muhamad Abdurahman, M.Pd.",
  dean_title: "Dekan FTIK UNISMU",
  dean_photo: "",
  dean_foreword_id: "Assalamu'alaikum Warahmatullahi Wabarakatuh. Selamat datang di Fakultas Teknik dan Ilmu Komputer Universitas Islam Dr. Khez Muttaqien. FTIK UNISMU hadir untuk mencetak generasi unggul yang menguasai teknologi, berakhlak mulia, dan siap berkontribusi nyata bagi bangsa dan umat.",
  dean_foreword_en: "Welcome to the Faculty of Engineering and Computer Science at UNISMU. We are committed to producing graduates with strong technical skills, noble character, and readiness to contribute meaningfully to society.",
  site_email: "ftik@unismu.ac.id",
  site_phone: "(0264) 123-4567",
};

export default function DeanSection() {
  const { lang, t } = useLang();
  const [data, setData] = useState<DeanData>(FALLBACK);

  useEffect(() => {
    settingsApi.get().then(res => {
      if (res.success && res.data) {
        const flat: Record<string, string> = {};
        Object.values(res.data as Record<string, Record<string, string>>).forEach(group =>
          Object.entries(group).forEach(([k, v]) => { flat[k] = v; })
        );
        setData(prev => ({
          ...prev,
          dean_name: flat.dean_name || prev.dean_name,
          dean_title: flat.dean_title || prev.dean_title,
          dean_photo: flat.dean_photo || prev.dean_photo,
          dean_foreword_id: flat.dean_foreword_id || prev.dean_foreword_id,
          dean_foreword_en: flat.dean_foreword_en || prev.dean_foreword_en,
          site_email: flat.site_email || prev.site_email,
          site_phone: flat.site_phone || prev.site_phone,
        }));
      }
    }).catch(() => { /* keep fallback */ });
  }, []);

  const photoSrc = data.dean_photo
    ? (data.dean_photo.startsWith("http") ? data.dean_photo : `${UPLOAD_URL}${data.dean_photo}`)
    : `https://ui-avatars.com/api/?name=${encodeURIComponent(data.dean_name)}&size=300&background=1a3a6b&color=fff&bold=true&font-size=0.3&length=2`;

  const foreword = lang === "en" ? data.dean_foreword_en : data.dean_foreword_id;
  const paragraphs = foreword.split(/\n+/).filter(Boolean);

  return (
    <section id="dean" style={{ background: "#fff", padding: "90px 24px" }}>
      <div style={{ maxWidth: 1300, margin: "0 auto" }}>
        <div style={{ display: "flex", alignItems: "center", gap: 10, marginBottom: 10 }}>
          <span style={{ display: "block", width: 28, height: 2, background: "var(--sky)", borderRadius: 2 }} />
          <span style={{ fontSize: "0.73rem", fontWeight: 700, letterSpacing: "2.5px", textTransform: "uppercase" as const, color: "var(--sky)" }}>{t("dean.eyebrow")}</span>
        </div>
        <h2 style={{ fontFamily: "var(--font-sora,sans-serif)", fontSize: "clamp(1.5rem,3vw,2.2rem)", fontWeight: 800, color: "var(--navy)", marginBottom: 48 }}>{t("dean.full_title")}</h2>

        <div style={{ display: "grid", gridTemplateColumns: "340px 1fr", gap: 64, alignItems: "start" }} className="dean-layout">
          {/* Photo + identity */}
          <div style={{ textAlign: "center" }}>
            <div style={{ position: "relative", width: 260, margin: "0 auto 24px" }}>
              <div style={{ position: "absolute", inset: -12, background: "linear-gradient(135deg,var(--sky),var(--blue-acc))", borderRadius: 24, zIndex: 0, opacity: 0.15 }} />
              <div style={{ position: "relative", zIndex: 1, borderRadius: 20, overflow: "hidden", boxShadow: "0 20px 60px rgba(10,22,40,0.18)", border: "4px solid #fff", aspectRatio: "3/4", background: "linear-gradient(160deg,#1b4590,#0b1a38)" }}>
                <img src={photoSrc} alt={data.dean_name} style={{ width: "100%", height: "100%", objectFit: "cover" }}
                  onError={(e) => { (e.currentTarget as HTMLImageElement).src = `https://ui-avatars.com/api/?name=${encodeURIComponent(data.dean_name)}&size=300&background=1a3a6b&color=fff&bold=true`; }} />
              </div>
              <div style={{ position: "absolute", bottom: -10, left: "50%", transform: "translateX(-50%)", background: "linear-gradient(135deg,var(--sky),var(--blue-acc))", color: "#fff", padding: "6px 20px", borderRadius: 50, fontSize: "0.72rem", fontWeight: 700, whiteSpace: "nowrap" as const, boxShadow: "0 4px 14px rgba(37,99,235,0.45)", zIndex: 2 }}>
                🎓 {lang === "en" ? "Dean of FTIK" : "Dekan FTIK"}
              </div>
            </div>

            <div style={{ marginTop: 20, background: "var(--off-white)", borderRadius: 16, padding: "20px 24px", border: "1px solid var(--gray-100)" }}>
              <div style={{ fontFamily: "var(--font-sora,sans-serif)", fontSize: "1rem", fontWeight: 800, color: "var(--navy)", marginBottom: 5 }}>{data.dean_name}</div>
              <div style={{ fontSize: "0.78rem", color: "var(--sky)", fontWeight: 600, marginBottom: 14 }}>{data.dean_title}</div>
              <div style={{ display: "flex", flexDirection: "column" as const, gap: 8, fontSize: "0.76rem", color: "#4b5b8a" }}>
                <div style={{ display: "flex", gap: 8 }}><span>📧</span> {data.site_email}</div>
                <div style={{ display: "flex", gap: 8 }}><span>📞</span> {data.site_phone}</div>
                <div style={{ display: "flex", gap: 8 }}><span>🏛️</span> Gedung FTIK Lt. 3</div>
              </div>
            </div>
          </div>

          {/* Foreword text */}
          <div>
            <div style={{ display: "flex", gap: 5, marginBottom: 20 }}>
              {[1,2,3,4,5].map(i => <span key={i} style={{ color: "var(--gold)", fontSize: "1rem" }}>★</span>)}
            </div>
            <div style={{ fontSize: "4rem", lineHeight: 1, color: "var(--sky)", opacity: 0.25, fontFamily: "Georgia, serif", marginBottom: -10 }}>"</div>
            <div style={{ display: "flex", flexDirection: "column" as const, gap: 20 }}>
              {paragraphs.length > 0
                ? paragraphs.map((para, i) => <p key={i} style={{ fontSize: "0.92rem", color: "#374a7a", lineHeight: 1.9 }}>{para}</p>)
                : <p style={{ fontSize: "0.92rem", color: "#374a7a", lineHeight: 1.9, fontStyle: "italic" }}>{lang === "en" ? "Loading foreword..." : "Memuat kata pengantar..."}</p>
              }
            </div>

            <div style={{ marginTop: 36, paddingTop: 28, borderTop: "1px solid var(--gray-100)", display: "flex", alignItems: "center", justifyContent: "space-between", flexWrap: "wrap" as const, gap: 16 }}>
              <div>
                <div style={{ fontFamily: "Georgia, serif", fontSize: "1.5rem", color: "var(--blue-acc)", fontStyle: "italic", marginBottom: 4 }}>
                  {data.dean_name.replace(/Prof\.|Dr\.|H\.|M\.T\.|M\.Kom\./g, "").trim()}
                </div>
                <div style={{ fontSize: "0.75rem", color: "var(--gray-500)" }}>{data.dean_name}</div>
              </div>
              <div style={{ background: "linear-gradient(135deg,var(--sky),var(--blue-acc))", color: "#fff", padding: "10px 22px", borderRadius: 10, fontSize: "0.8rem", fontWeight: 700, display: "flex", alignItems: "center", gap: 8 }}>
                🏛️ FTIK UNISMU
              </div>
            </div>
          </div>
        </div>
      </div>

      <style>{`
        @media(max-width:900px){.dean-layout{grid-template-columns:1fr!important}}
        @media(max-width:900px){.dean-layout>div:first-child{width:220px;margin:0 auto 32px}}
      `}</style>
    </section>
  );
}
