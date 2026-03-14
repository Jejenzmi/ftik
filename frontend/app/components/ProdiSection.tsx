"use client";
import { useState, useEffect } from "react";
import { programApi, type StudyProgram } from "../../lib/api";
import { useLang } from "../context/LanguageContext";

export default function ProdiSection() {
  const { lang } = useLang();
  const [programs, setPrograms] = useState<StudyProgram[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    programApi.list().then(res => {
      if (res.success && res.data) setPrograms((res.data as StudyProgram[]).filter(p => p.isActive));
      setLoading(false);
    });
  }, []);

  const accColor: Record<string, { bg: string; text: string }> = {
    A: { bg: "#dcfce7", text: "#166534" },
    B: { bg: "#fef9c3", text: "#854d0e" },
    C: { bg: "#fee2e2", text: "#991b1b" },
  };

  return (
    <section id="prodi" style={{ padding: "80px 0", background: "linear-gradient(180deg, #f4f7fc 0%, #fff 100%)" }}>
      <div style={{ maxWidth: 1280, margin: "0 auto", padding: "0 32px" }}>
        <div style={{ textAlign: "center", marginBottom: 52 }}>
          <div style={{ display: "inline-flex", alignItems: "center", gap: 8, background: "rgba(37,99,235,0.1)", borderRadius: 20, padding: "6px 18px", fontSize: "0.78rem", fontWeight: 700, color: "#2563eb", letterSpacing: "1px", textTransform: "uppercase", marginBottom: 16 }}>
            🎓 Program Studi
          </div>
          <h2 style={{ fontFamily: "'Sora',sans-serif", fontSize: "clamp(1.6rem,3vw,2.2rem)", fontWeight: 800, color: "#08112a", marginBottom: 12 }}>
            {lang === "en" ? "Our Study Programs" : "Program Studi Kami"}
          </h2>
          <p style={{ color: "#374a7a", maxWidth: 520, margin: "0 auto" }}>
            {lang === "en" ? "Three accredited study programs preparing industry-ready graduates" : "Tiga program studi terakreditasi yang mencetak lulusan siap industri"}
          </p>
        </div>

        {loading ? (
          <div style={{ textAlign: "center", padding: "40px", color: "#6b7fa8" }}>⏳ Memuat program studi...</div>
        ) : (
          <div style={{ display: "grid", gridTemplateColumns: "repeat(3, 1fr)", gap: 28 }} className="prodi-grid">
            {programs.map(p => (
              <div key={p.id}
                style={{ background: "#fff", borderRadius: 24, overflow: "hidden", border: "1px solid #e8edf8", boxShadow: "0 4px 24px rgba(10,22,40,0.07)", transition: "transform .2s, box-shadow .2s" }}
                onMouseEnter={e => { const el = e.currentTarget as HTMLElement; el.style.transform = "translateY(-6px)"; el.style.boxShadow = "0 16px 48px rgba(10,22,40,0.15)"; }}
                onMouseLeave={e => { const el = e.currentTarget as HTMLElement; el.style.transform = "none"; el.style.boxShadow = "0 4px 24px rgba(10,22,40,0.07)"; }}>
                {/* Header band */}
                <div style={{ background: p.color ?? "#2563eb", padding: "32px 28px", position: "relative", overflow: "hidden" }}>
                  <div style={{ position: "absolute", top: -20, right: -20, width: 100, height: 100, borderRadius: "50%", background: "rgba(255,255,255,0.1)" }} />
                  <div style={{ fontSize: "2.8rem", marginBottom: 10 }}>{p.icon ?? "🎓"}</div>
                  <h3 style={{ fontFamily: "'Sora',sans-serif", fontSize: "1.2rem", fontWeight: 800, color: "#fff", marginBottom: 4 }}>{lang === "en" ? p.nameEn : p.name}</h3>
                  <div style={{ fontSize: "0.75rem", color: "rgba(255,255,255,0.7)" }}>{p.level} · {lang === "en" ? "FTIK UNISMU" : "FTIK UNISMU"}</div>
                </div>

                <div style={{ padding: "24px 28px" }}>
                  <div style={{ display: "flex", gap: 8, marginBottom: 14 }}>
                    <span style={{ padding: "4px 12px", borderRadius: 20, background: accColor[p.accreditation]?.bg ?? "#f0f4ff", color: accColor[p.accreditation]?.text ?? "#374a7a", fontSize: "0.72rem", fontWeight: 700 }}>
                      Akreditasi {p.accreditation}
                    </span>
                    <span style={{ padding: "4px 12px", borderRadius: 20, background: "#f0f4ff", color: "#374a7a", fontSize: "0.72rem", fontWeight: 600 }}>
                      👥 {p.studentCount} Mahasiswa
                    </span>
                  </div>

                  <p style={{ fontSize: "0.85rem", color: "#374a7a", lineHeight: 1.6, marginBottom: 16 }}>
                    {((lang === "en" ? p.descriptionEn : p.description) ?? "").slice(0, 140)}...
                  </p>

                  {p.headName && (
                    <div style={{ display: "flex", alignItems: "center", gap: 10, padding: "10px 14px", background: "#f8faff", borderRadius: 10, border: "1px solid #e8edf8", marginBottom: 18 }}>
                      <div style={{ width: 32, height: 32, borderRadius: "50%", background: p.color ?? "#2563eb", display: "flex", alignItems: "center", justifyContent: "center", color: "#fff", fontWeight: 700, fontSize: "0.75rem", flexShrink: 0 }}>
                        {p.headName.charAt(0)}
                      </div>
                      <div>
                        <div style={{ fontSize: "0.65rem", color: "#6b7fa8", fontWeight: 600, textTransform: "uppercase" }}>Ketua Prodi</div>
                        <div style={{ fontSize: "0.78rem", fontWeight: 700, color: "#0b1a38" }}>{p.headName}</div>
                      </div>
                    </div>
                  )}

                  <a href={`/prodi/${p.slug}`}
                    style={{ display: "block", padding: "11px", borderRadius: 12, background: p.color ?? "#2563eb", color: "#fff", textDecoration: "none", fontWeight: 700, fontSize: "0.85rem", textAlign: "center" }}>
                    {lang === "en" ? "Learn More →" : "Selengkapnya →"}
                  </a>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>
      <style>{`@media(max-width:900px){.prodi-grid{grid-template-columns:1fr!important}}`}</style>
    </section>
  );
}
