"use client";
import { useEffect, useState } from "react";
import { settingsApi, linkApi, type LinkItem } from "../../lib/api";
import { useLang } from "../context/LanguageContext";

interface SiteSettings {
  site_name: string; site_address: string; site_email: string;
  site_phone: string; site_footer: string;
  social_instagram: string; social_facebook: string;
  social_youtube: string; social_whatsapp: string;
}

const FALLBACK_SETTINGS: SiteSettings = {
  site_name: "FTIK UNISMU", site_address: "Jl. Raya Cipanas No. 1, Cianjur, Jawa Barat",
  site_email: "ftik@unismu.ac.id", site_phone: "(0264) 123-4567",
  site_footer: "Hak cipta dilindungi undang-undang.",
  social_instagram: "#", social_facebook: "#",
  social_youtube: "#", social_whatsapp: "6281234567890",
};

export default function Footer() {
  const { lang, t } = useLang();
  const [settings, setSettings] = useState<SiteSettings>(FALLBACK_SETTINGS);
  const [links, setLinks] = useState<LinkItem[]>([]);

  useEffect(() => {
    // Fetch site settings
    settingsApi.get().then(res => {
      if (res.success && res.data) {
        const flat: Record<string, string> = {};
        Object.values(res.data as Record<string, Record<string, string>>).forEach(group =>
          Object.entries(group).forEach(([k, v]) => { flat[k] = v; })
        );
        setSettings(prev => ({ ...prev, ...flat }));
      }
    }).catch(() => {});

    // Fetch external links (for quick links section)
    linkApi.list({ isActive: "true" }).then(res => {
      if (res.success && (res.data as { items: LinkItem[] })?.items) {
        setLinks((res.data as { items: LinkItem[] }).items.slice(0, 6));
      }
    }).catch(() => {});
  }, []);

  const socials = [
    { icon: "📸", url: settings.social_instagram, label: "Instagram" },
    { icon: "📘", url: settings.social_facebook, label: "Facebook" },
    { icon: "▶️", url: settings.social_youtube, label: "YouTube" },
    { icon: "💬", url: settings.social_whatsapp ? `https://wa.me/${settings.social_whatsapp}` : "#", label: "WhatsApp" },
  ];

  return (
    <footer id="footer" style={{ background: "var(--navy)" }}>
      <div style={{ maxWidth: 1300, margin: "0 auto", padding: "64px 24px 48px", display: "grid", gridTemplateColumns: "2fr 1fr 1fr 1fr", gap: 48, borderBottom: "1px solid rgba(255,255,255,0.07)" }} className="footer-grid">

        {/* Brand */}
        <div>
          <div style={{ display: "flex", alignItems: "center", gap: 12, marginBottom: 18 }}>
            <div style={{ width: 44, height: 44, borderRadius: 10, background: "linear-gradient(135deg,var(--sky),var(--blue-acc))", display: "flex", alignItems: "center", justifyContent: "center", fontWeight: 800, fontFamily: "var(--font-sora,sans-serif)", color: "#fff", fontSize: "1.1rem" }}>FT</div>
            <div>
              <div style={{ fontFamily: "var(--font-sora,sans-serif)", fontSize: "1rem", fontWeight: 700, color: "#fff" }}>{settings.site_name}</div>
              <div style={{ fontSize: "0.68rem", color: "var(--gray-500)" }}>Univ. Islam Dr Khez Muttaqien</div>
            </div>
          </div>
          <p style={{ fontSize: "0.82rem", lineHeight: 1.75, color: "var(--gray-500)", marginBottom: 18 }}>{t("footer.desc")}</p>
          <div style={{ fontSize: "0.78rem", color: "var(--gray-500)", lineHeight: 1.8, marginBottom: 20 }}>
            {settings.site_address && <div>📍 {settings.site_address}</div>}
            {settings.site_phone && <div>📞 {settings.site_phone}</div>}
            {settings.site_email && <div>✉️ {settings.site_email}</div>}
          </div>
          <div style={{ display: "flex", gap: 8 }}>
            {socials.map(s => (
              <a key={s.label} href={s.url || "#"} target="_blank" rel="noopener noreferrer"
                style={{ width: 36, height: 36, borderRadius: 8, background: "rgba(255,255,255,0.06)", border: "1px solid rgba(255,255,255,0.1)", display: "flex", alignItems: "center", justifyContent: "center", fontSize: "0.95rem", cursor: "pointer", transition: "all .2s", textDecoration: "none" }}
                onMouseEnter={e => (e.currentTarget as HTMLElement).style.background = "var(--sky)"}
                onMouseLeave={e => (e.currentTarget as HTMLElement).style.background = "rgba(255,255,255,0.06)"}>
                {s.icon}
              </a>
            ))}
          </div>
        </div>

        {/* External Links from API */}
        <div>
          <h4 style={{ fontFamily: "var(--font-sora,sans-serif)", fontSize: "0.85rem", fontWeight: 700, color: "#fff", marginBottom: 18, textTransform: "uppercase" as const, letterSpacing: 1 }}>
            {lang === "en" ? "Quick Links" : "Tautan Cepat"}
          </h4>
          <div style={{ display: "flex", flexDirection: "column" as const, gap: 10 }}>
            {links.length > 0 ? links.map(l => (
              <a key={l.id} href={l.url} target="_blank" rel="noopener noreferrer"
                onClick={() => linkApi.trackClick(l.id)}
                style={{ fontSize: "0.8rem", color: "var(--gray-500)", textDecoration: "none", display: "flex", alignItems: "center", gap: 7, transition: "color .18s" }}
                onMouseEnter={e => (e.currentTarget as HTMLElement).style.color = "var(--sky-light)"}
                onMouseLeave={e => (e.currentTarget as HTMLElement).style.color = "var(--gray-500)"}>
                <span style={{ color: "var(--sky)" }}>{l.icon || "›"}</span> {l.title}
              </a>
            )) : (lang === "id"
              ? ["SIAKAD Online", "LMS UNISMU", "My UNISMU", "Perpustakaan Digital", "PMB Online"]
              : ["SIAKAD Online", "UNISMU LMS", "My UNISMU", "Digital Library", "Online Admission"]
            ).map(label => (
              <a key={label} href="#" style={{ fontSize: "0.8rem", color: "var(--gray-500)", textDecoration: "none", display: "flex", alignItems: "center", gap: 7 }}
                onMouseEnter={e => (e.currentTarget as HTMLElement).style.color = "var(--sky-light)"}
                onMouseLeave={e => (e.currentTarget as HTMLElement).style.color = "var(--gray-500)"}>
                <span style={{ color: "var(--sky)" }}>›</span> {label}
              </a>
            ))}
          </div>
        </div>

        {/* Journal & Research */}
        <div>
          <h4 style={{ fontFamily: "var(--font-sora,sans-serif)", fontSize: "0.85rem", fontWeight: 700, color: "#fff", marginBottom: 18, textTransform: "uppercase" as const, letterSpacing: 1 }}>{t("footer.journal")}</h4>
          <div style={{ display: "flex", flexDirection: "column" as const, gap: 10 }}>
            {(lang === "id"
              ? ["Open Journal", "Perpustakaan Digital", "Repository UNISMU", "SIMLITABMAS", "Majalah Ilmiah"]
              : ["Open Journal", "Digital Library", "UNISMU Repository", "SIMLITABMAS", "Scientific Magazine"]
            ).map(l => (
              <a key={l} href="#" style={{ fontSize: "0.8rem", color: "var(--gray-500)", textDecoration: "none", display: "flex", alignItems: "center", gap: 7, transition: "color .18s" }}
                onMouseEnter={e => (e.currentTarget as HTMLElement).style.color = "var(--sky-light)"}
                onMouseLeave={e => (e.currentTarget as HTMLElement).style.color = "var(--gray-500)"}>
                <span style={{ color: "var(--sky)" }}>›</span> {l}
              </a>
            ))}
          </div>
        </div>

        {/* Community */}
        <div>
          <h4 style={{ fontFamily: "var(--font-sora,sans-serif)", fontSize: "0.85rem", fontWeight: 700, color: "#fff", marginBottom: 18, textTransform: "uppercase" as const, letterSpacing: 1 }}>{t("footer.community")}</h4>
          <div style={{ display: "flex", flexDirection: "column" as const, gap: 10 }}>
            {(lang === "id"
              ? ["Kemendikbud RI", "LLDIKTI Wil. IV", "Career Center", "Alumni Network", "Kebijakan Privasi"]
              : ["Ministry of Education", "LLDIKTI Region IV", "Career Center", "Alumni Network", "Privacy Policy"]
            ).map(l => (
              <a key={l} href="#" style={{ fontSize: "0.8rem", color: "var(--gray-500)", textDecoration: "none", display: "flex", alignItems: "center", gap: 7, transition: "color .18s" }}
                onMouseEnter={e => (e.currentTarget as HTMLElement).style.color = "var(--sky-light)"}
                onMouseLeave={e => (e.currentTarget as HTMLElement).style.color = "var(--gray-500)"}>
                <span style={{ color: "var(--sky)" }}>›</span> {l}
              </a>
            ))}
          </div>
        </div>
      </div>

      <div style={{ maxWidth: 1300, margin: "0 auto", padding: "20px 24px", display: "flex", alignItems: "center", justifyContent: "space-between", fontSize: "0.74rem", color: "var(--gray-500)", flexWrap: "wrap", gap: 12 }}>
        <div>© {new Date().getFullYear()} <strong style={{ color: "var(--sky-light)" }}>FTIK UNISMU</strong> — Universitas Islam Dr Khez Muttaqien. {settings.site_footer || t("footer.copyright")}</div>
        <div style={{ display: "flex", gap: 16 }}>
          <a href="#" style={{ color: "var(--sky-light)", textDecoration: "none" }}>{t("footer.privacy")}</a>
          <a href="#" style={{ color: "var(--sky-light)", textDecoration: "none" }}>{t("footer.terms")}</a>
          <a href="#" style={{ color: "var(--sky-light)", textDecoration: "none" }}>{t("footer.sitemap")}</a>
        </div>
      </div>

      <style>{`@media(max-width:900px){.footer-grid{grid-template-columns:1fr 1fr!important}} @media(max-width:600px){.footer-grid{grid-template-columns:1fr!important}}`}</style>
    </footer>
  );
}
