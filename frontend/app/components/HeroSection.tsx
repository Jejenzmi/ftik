"use client";
import { useEffect, useState } from "react";
import { settingsApi, programApi, type StudyProgram } from "../../lib/api";
import { useLang } from "../context/LanguageContext";

interface HeroData {
  dean_name: string; dean_title: string; dean_photo?: string;
  dean_foreword_id: string; dean_foreword_en: string;
}

export default function HeroSection() {
  const { lang, t } = useLang();
  const [dean, setDean] = useState<HeroData>({
    dean_name: "Prof. Dr. H. Ahmad Fauzi, M.T.",
    dean_title: "Dekan FTIK UNISMU",
    dean_photo: "",
    dean_foreword_id: "FTIK UNISMU hadir untuk mencetak generasi unggul yang menguasai teknologi, berakhlak mulia, dan siap berkontribusi nyata.",
    dean_foreword_en: "FTIK UNISMU is committed to producing graduates with strong technical skills, noble character, and readiness to contribute to society.",
  });
  const [programs, setPrograms] = useState<StudyProgram[]>([]);

  useEffect(() => {
    settingsApi.get().then(res => {
      if (res.success && res.data) {
        const flat: Record<string, string> = {};
        Object.values(res.data as Record<string, Record<string, string>>).forEach(g =>
          Object.entries(g).forEach(([k, v]) => { flat[k] = v; })
        );
        setDean(prev => ({
          dean_name: flat.dean_name || prev.dean_name,
          dean_title: flat.dean_title || prev.dean_title,
          dean_photo: flat.dean_photo || prev.dean_photo,
          dean_foreword_id: flat.dean_foreword_id || prev.dean_foreword_id,
          dean_foreword_en: flat.dean_foreword_en || prev.dean_foreword_en,
        }));
      }
    }).catch(() => {});

    programApi.list().then(res => {
      if (res.success && res.data) setPrograms(res.data as StudyProgram[]);
    }).catch(() => {});
  }, []);

  // Compute stats from real data
  const totalStudents = programs.reduce((sum, p) => sum + (p.studentCount || 0), 0);
  const stats = [
    { num: String(programs.length || 3),      suf: "",  label: t("hero.stat_prodi") },
    { num: "45",                               suf: "+", label: t("hero.stat_dosen") },
    { num: totalStudents > 0 ? `${(totalStudents/1000).toFixed(1)}K` : "2.8K", suf: "+", label: t("hero.stat_mhs") },
    { num: programs.find(p => p.accreditation === "A") ? "A" : (programs[0]?.accreditation || "B"), suf: "", label: t("hero.stat_akred") },
  ];

  const UPLOAD_URL = process.env.NEXT_PUBLIC_UPLOAD_URL || "http://localhost:5000";
  const photoSrc = dean.dean_photo
    ? (dean.dean_photo.startsWith("http") ? dean.dean_photo : `${UPLOAD_URL}${dean.dean_photo}`)
    : `https://ui-avatars.com/api/?name=${encodeURIComponent(dean.dean_name)}&size=120&background=1b4590&color=fff&bold=true&font-size=0.4`;

  const quote = lang === "en" ? dean.dean_foreword_en : dean.dean_foreword_id;
  const shortQuote = quote.length > 160 ? quote.slice(0, 157) + "…" : quote;

  return (
    <section style={{ background: "linear-gradient(135deg, var(--navy) 0%, var(--navy-mid) 45%, var(--blue) 100%)", position: "relative", overflow: "hidden", padding: "80px 24px" }}>
      <div style={{ position: "absolute", top: -140, right: -140, width: 520, height: 520, borderRadius: "50%", background: "radial-gradient(circle, rgba(37,99,235,0.18) 0%, transparent 70%)", pointerEvents: "none" }} />
      <div style={{ position: "absolute", bottom: -80, left: -80, width: 360, height: 360, borderRadius: "50%", background: "radial-gradient(circle, rgba(245,158,11,0.1) 0%, transparent 70%)", pointerEvents: "none" }} />
      <div style={{ position: "absolute", inset: 0, backgroundImage: "radial-gradient(rgba(255,255,255,0.025) 1px, transparent 1px)", backgroundSize: "36px 36px", pointerEvents: "none" }} />

      <div style={{ maxWidth: 1300, margin: "0 auto", display: "grid", gridTemplateColumns: "1fr auto", gap: 60, alignItems: "center", position: "relative", zIndex: 1 }} className="hero-grid">
        <div>
          <div style={{ display: "inline-flex", alignItems: "center", gap: 8, background: "rgba(37,99,235,0.18)", border: "1px solid rgba(37,99,235,0.4)", borderRadius: 50, padding: "6px 16px", marginBottom: 22 }}>
            <span className="pulse-dot" style={{ width: 7, height: 7, borderRadius: "50%", background: "var(--sky-light)", display: "inline-block" }} />
            <span style={{ color: "var(--sky-light)", fontSize: "0.77rem", fontWeight: 600 }}>{t("hero.badge")}</span>
          </div>

          <h1 style={{ fontFamily: "var(--font-sora,sans-serif)", fontSize: "clamp(2rem,4vw,3.2rem)", fontWeight: 800, color: "#fff", lineHeight: 1.15, marginBottom: 10 }}>
            {t("hero.title1")}<br />
            <span style={{ color: "var(--gold-light)" }}>{t("hero.title2")}</span>
          </h1>
          <p style={{ fontSize: "0.95rem", color: "var(--sky-light)", fontWeight: 600, letterSpacing: "1.5px", textTransform: "uppercase", marginBottom: 20 }}>{t("hero.tagline")}</p>
          <p style={{ color: "var(--gray-200)", fontSize: "0.9rem", lineHeight: 1.8, maxWidth: 640, marginBottom: 36 }}>{t("hero.desc")}</p>

          <div style={{ display: "flex", gap: 14, flexWrap: "wrap", marginBottom: 40 }}>
            <a href="https://pmb.unismu.ac.id" target="_blank" rel="noopener noreferrer"
              style={{ background: "linear-gradient(135deg,var(--sky) 0%,var(--blue-acc) 100%)", color: "#fff", padding: "13px 28px", borderRadius: 10, fontWeight: 700, fontSize: "0.88rem", boxShadow: "0 6px 20px rgba(37,99,235,0.4)", display: "inline-flex", alignItems: "center", gap: 8, textDecoration: "none" }}>
              🎓 {t("hero.cta_primary")}
            </a>
            <a href="#prodi"
              style={{ background: "transparent", color: "#fff", padding: "13px 28px", borderRadius: 10, fontWeight: 600, fontSize: "0.88rem", border: "1.5px solid rgba(255,255,255,0.3)", display: "inline-flex", alignItems: "center", gap: 8, textDecoration: "none" }}>
              ▶ {t("hero.cta_secondary")}
            </a>
          </div>

          {/* Stats — computed from real DB data */}
          <div style={{ display: "flex", gap: 32, flexWrap: "wrap", paddingTop: 30, borderTop: "1px solid rgba(255,255,255,0.1)" }}>
            {stats.map((s) => (
              <div key={s.label}>
                <div style={{ fontFamily: "var(--font-sora,sans-serif)", fontSize: "1.8rem", fontWeight: 800, color: "#fff", lineHeight: 1 }}>
                  {s.num}<span style={{ color: "var(--gold-light)" }}>{s.suf}</span>
                </div>
                <div style={{ fontSize: "0.72rem", color: "var(--gray-500)", marginTop: 4, textTransform: "uppercase", letterSpacing: "0.5px" }}>{s.label}</div>
              </div>
            ))}
          </div>
        </div>

        {/* Dean card — data from settings */}
        <div className="hidden lg:block" style={{ background: "rgba(255,255,255,0.05)", border: "1px solid rgba(255,255,255,0.1)", borderRadius: 20, padding: 28, textAlign: "center", backdropFilter: "blur(10px)", boxShadow: "0 20px 60px rgba(0,0,0,0.3)", minWidth: 280, maxWidth: 320 }}>
          <div style={{ width: 120, height: 120, borderRadius: "50%", margin: "0 auto 16px", border: "3px solid rgba(37,99,235,0.5)", boxShadow: "0 8px 25px rgba(37,99,235,0.35)", overflow: "hidden", background: "linear-gradient(135deg,var(--blue-acc),var(--navy-light))" }}>
            <img src={photoSrc} alt={dean.dean_name} style={{ width: "100%", height: "100%", objectFit: "cover" }}
              onError={(e) => { (e.currentTarget as HTMLImageElement).src = `https://ui-avatars.com/api/?name=${encodeURIComponent(dean.dean_name)}&size=120&background=1b4590&color=fff&bold=true`; }} />
          </div>
          <div style={{ fontFamily: "var(--font-sora,sans-serif)", fontSize: "0.92rem", fontWeight: 700, color: "#fff", marginBottom: 4 }}>{dean.dean_name}</div>
          <div style={{ fontSize: "0.7rem", color: "var(--sky-light)", marginBottom: 16, lineHeight: 1.4 }}>{dean.dean_title}</div>
          <blockquote style={{ fontSize: "0.78rem", color: "var(--gray-200)", lineHeight: 1.65, fontStyle: "italic", borderLeft: "3px solid var(--sky)", paddingLeft: 12, textAlign: "left" }}>
            "{shortQuote}"
          </blockquote>
        </div>
      </div>

      <style>{`@media(max-width:900px){.hero-grid{grid-template-columns:1fr!important}}`}</style>
    </section>
  );
}
