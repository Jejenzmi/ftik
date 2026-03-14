"use client";
import { useLang } from "../context/LanguageContext";
import { Search } from "lucide-react";

export default function Topbar() {
  const { lang, setLang, t } = useLang();
  return (
    <div style={{ background: "var(--navy)", borderBottom: "1px solid rgba(255,255,255,0.06)" }}>
      <div style={{ maxWidth: 1300, margin: "0 auto", padding: "0 24px", display: "flex", alignItems: "center", justifyContent: "space-between", height: 38 }}>
        {/* Left links */}
        <div style={{ display: "flex", alignItems: "center" }}>
          {[
            { icon: "🎓", label: t("top.accreditation"), href: "#" },
            { icon: "💻", label: t("top.lms"), href: "#" },
            { icon: "🪪", label: t("top.my"), href: "#" },
            { icon: "📖", label: t("top.siakad"), href: "#" },
          ].map((item) => (
            <a
              key={item.label}
              href={item.href}
              style={{
                color: "var(--gray-200)", fontSize: "0.74rem", display: "flex", alignItems: "center", gap: 5,
                padding: "0 12px", height: 38, borderRight: "1px solid rgba(255,255,255,0.07)",
                transition: "color .18s",
              }}
              onMouseEnter={(e) => ((e.currentTarget as HTMLAnchorElement).style.color = "var(--gold-light)")}
              onMouseLeave={(e) => ((e.currentTarget as HTMLAnchorElement).style.color = "var(--gray-200)")}
            >
              <span>{item.icon}</span> {item.label}
            </a>
          ))}
        </div>

        {/* Right */}
        <div style={{ display: "flex", alignItems: "center", gap: 10 }}>
          {/* Search */}
          <div style={{ display: "flex", alignItems: "center", background: "rgba(255,255,255,0.07)", border: "1px solid rgba(255,255,255,0.12)", borderRadius: 20, padding: "3px 12px", gap: 6 }}>
            <Search size={12} color="var(--gray-500)" />
            <input
              type="text"
              placeholder={t("top.search")}
              style={{ background: "none", border: "none", outline: "none", color: "#fff", fontSize: "0.74rem", width: 110 }}
            />
          </div>
          {/* Lang toggle */}
          {(["id", "en"] as const).map((l) => (
            <button
              key={l}
              onClick={() => setLang(l)}
              style={{
                display: "flex", alignItems: "center", gap: 5, padding: "3px 12px",
                borderRadius: 20, fontSize: "0.72rem", fontWeight: 600, cursor: "pointer", border: "1.5px solid",
                borderColor: lang === l ? "var(--sky)" : "rgba(255,255,255,0.15)",
                background: lang === l ? "var(--sky)" : "transparent",
                color: lang === l ? "#fff" : "var(--gray-200)", transition: "all .2s",
              }}
            >
              <img src={l === "id" ? "https://flagcdn.com/16x12/id.png" : "https://flagcdn.com/16x12/gb.png"} alt={l} style={{ width: 16, height: 12 }} />
              {l.toUpperCase()}
            </button>
          ))}
        </div>
      </div>
    </div>
  );
}
