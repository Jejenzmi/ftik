"use client";
import { useLang } from "../context/LanguageContext";

export default function CTASection() {
  const { t } = useLang();
  return (
    <section style={{ background: "var(--off-white)", padding: "90px 24px", textAlign: "center" }}>
      <div style={{ maxWidth: 820, margin: "0 auto" }}>
        <div style={{ display: "flex", alignItems: "center", justifyContent: "center", gap: 10, marginBottom: 16 }}>
          <span style={{ display: "block", width: 28, height: 2, background: "var(--sky)", borderRadius: 2 }} />
          <span style={{ fontSize: "0.73rem", fontWeight: 700, letterSpacing: "2.5px", textTransform: "uppercase" as const, color: "var(--sky)" }}>{t("cta.eyebrow")}</span>
          <span style={{ display: "block", width: 28, height: 2, background: "var(--sky)", borderRadius: 2 }} />
        </div>
        <h2 style={{ fontFamily: "var(--font-sora,sans-serif)", fontSize: "clamp(1.8rem,3.5vw,2.8rem)", fontWeight: 800, color: "var(--navy)", marginBottom: 18, lineHeight: 1.2 }}>
          {t("cta.title1")}<br /><span style={{ color: "var(--sky)" }}>{t("cta.title2")}</span>
        </h2>
        <p style={{ color: "var(--gray-500)", fontSize: "0.95rem", lineHeight: 1.8, marginBottom: 40, maxWidth: 640, margin: "0 auto 40px" }}>{t("cta.sub")}</p>
        <div style={{ display: "flex", gap: 16, justifyContent: "center", flexWrap: "wrap", marginBottom: 56 }}>
          <a href="#" style={{ background: "linear-gradient(135deg,var(--sky) 0%,var(--blue-acc) 100%)", color: "#fff", padding: "15px 36px", borderRadius: 12, fontWeight: 700, fontSize: "0.95rem", boxShadow: "0 6px 20px rgba(37,99,235,0.4)", display: "inline-flex", alignItems: "center", gap: 8, textDecoration: "none" }}>
            🎓 {t("cta.primary")}
          </a>
          <a href="#footer" style={{ background: "transparent", color: "var(--navy)", padding: "15px 36px", borderRadius: 12, fontWeight: 600, fontSize: "0.95rem", border: "1.5px solid var(--blue-acc)", display: "inline-flex", alignItems: "center", gap: 8, textDecoration: "none" }}>
            📞 {t("cta.secondary")}
          </a>
        </div>

        {/* Campus illustration banner */}
        <div style={{ borderRadius: 20, overflow: "hidden", boxShadow: "0 20px 60px rgba(10,22,40,0.14)", aspectRatio: "16/5", background: "linear-gradient(135deg,var(--navy) 0%,var(--blue) 50%,var(--navy-mid) 100%)", display: "flex", alignItems: "center", justifyContent: "center", position: "relative" as const }}>
          <div style={{ position: "absolute", inset: 0, backgroundImage: "radial-gradient(rgba(255,255,255,0.03) 1px, transparent 1px)", backgroundSize: "32px 32px" }} />
          <div style={{ textAlign: "center", position: "relative" as const, zIndex: 1 }}>
            <div style={{ fontSize: "4rem", marginBottom: 12 }}>🏛️</div>
            <div style={{ fontFamily: "var(--font-sora,sans-serif)", fontSize: "1.2rem", fontWeight: 700, color: "#fff" }}>FTIK UNISMU</div>
            <div style={{ color: "var(--sky-light)", fontSize: "0.82rem" }}>Universitas Islam Dr. Khez Muttaqien · Purwakarta</div>
          </div>
        </div>
      </div>
    </section>
  );
}
