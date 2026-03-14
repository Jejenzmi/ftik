"use client";
import { useState, useEffect } from "react";
import { useLang } from "../context/LanguageContext";
import { Menu, X, ChevronDown } from "lucide-react";
import { menuApi, type MenuItem } from "../../lib/api";

const S = {
  header: { background: "var(--navy-mid)", position: "sticky" as const, top: 0, zIndex: 100, boxShadow: "0 2px 24px rgba(0,0,0,0.45)" },
  inner: { maxWidth: 1300, margin: "0 auto", padding: "0 24px", display: "flex", alignItems: "center", height: 72, gap: 28 },
  logoIcon: { width: 48, height: 48, borderRadius: 10, background: "linear-gradient(135deg, var(--sky) 0%, var(--blue-acc) 100%)", display: "flex", alignItems: "center", justifyContent: "center", fontSize: "1.1rem", fontWeight: 800, color: "#fff", boxShadow: "0 4px 15px rgba(37,99,235,0.4)", flexShrink: 0, fontFamily: "var(--font-sora,sans-serif)" },
  navLink: { display: "flex", alignItems: "center", gap: 5, color: "var(--gray-200)", fontSize: "0.84rem", fontWeight: 500, padding: "10px 13px", borderRadius: 8, cursor: "pointer", whiteSpace: "nowrap" as const, background: "transparent", border: "none", transition: "all .18s", textDecoration: "none" as const },
  pmb: { background: "linear-gradient(135deg,var(--gold) 0%,#d97706 100%)", color: "var(--navy)", fontWeight: 700, borderRadius: 8, padding: "9px 18px", boxShadow: "0 4px 12px rgba(245,158,11,.35)", border: "none", cursor: "pointer", fontSize: "0.84rem", display: "flex", alignItems: "center", gap: 6, whiteSpace: "nowrap" as const, textDecoration: "none" as const },
  dropdown: { position: "absolute" as const, top: "calc(100% + 6px)", left: 0, background: "var(--navy-light)", border: "1px solid rgba(255,255,255,0.08)", borderRadius: 12, minWidth: 230, boxShadow: "0 20px 50px rgba(0,0,0,.5)", zIndex: 200, overflow: "hidden" },
  ddLink: { display: "flex", alignItems: "center", gap: 10, padding: "11px 18px", color: "var(--gray-200)", fontSize: "0.83rem", borderBottom: "1px solid rgba(255,255,255,0.04)", transition: "all .15s", textDecoration: "none" as const },
};

// Static fallback menu — shown instantly before API responds
const FALLBACK_MENUS = [
  { id: 1, label: "Beranda", labelEn: "Home", href: "/", icon: "", isVisible: true, sortOrder: 1, target: "_self", children: [] },
  { id: 2, label: "Profil", labelEn: "Profile", href: "#", icon: "", isVisible: true, sortOrder: 2, target: "_self", children: [
    { id: 21, label: "Sambutan Dekan", labelEn: "Dean's Foreword", href: "#dean", icon: "", isVisible: true, sortOrder: 1, target: "_self" },
    { id: 22, label: "Visi & Misi", labelEn: "Vision & Mission", href: "/profil/visi-misi", icon: "", isVisible: true, sortOrder: 2, target: "_self" },
    { id: 23, label: "Struktur Organisasi", labelEn: "Org. Structure", href: "/profil/struktur", icon: "", isVisible: true, sortOrder: 3, target: "_self" },
    { id: 24, label: "Tenaga Pendidik", labelEn: "Academic Staff", href: "/profil/dosen", icon: "", isVisible: true, sortOrder: 4, target: "_self" },
  ]},
  { id: 3, label: "Program Studi", labelEn: "Study Programs", href: "#", icon: "", isVisible: true, sortOrder: 3, target: "_self", children: [
    { id: 31, label: "Teknik Mesin", labelEn: "Mechanical Engineering", href: "/prodi/teknik-mesin", icon: "⚙️", isVisible: true, sortOrder: 1, target: "_self" },
    { id: 32, label: "Teknik Elektro", labelEn: "Electrical Engineering", href: "/prodi/teknik-elektro", icon: "⚡", isVisible: true, sortOrder: 2, target: "_self" },
    { id: 33, label: "Sistem Informasi", labelEn: "Information Systems", href: "/prodi/sistem-informasi", icon: "💻", isVisible: true, sortOrder: 3, target: "_self" },
  ]},
  { id: 4, label: "Akademik", labelEn: "Academic", href: "#", icon: "", isVisible: true, sortOrder: 4, target: "_self", children: [
    { id: 41, label: "Kalender Akademik", labelEn: "Academic Calendar", href: "/akademik/kalender", icon: "", isVisible: true, sortOrder: 1, target: "_self" },
    { id: 42, label: "Jadwal Kuliah", labelEn: "Class Schedule", href: "/akademik/jadwal", icon: "", isVisible: true, sortOrder: 2, target: "_self" },
    { id: 43, label: "Beasiswa", labelEn: "Scholarship", href: "/akademik/beasiswa", icon: "", isVisible: true, sortOrder: 4, target: "_self" },
  ]},
  { id: 5, label: "Penelitian", labelEn: "Research", href: "#", icon: "", isVisible: true, sortOrder: 5, target: "_self", children: [
    { id: 51, label: "Publikasi Jurnal", labelEn: "Journal Publication", href: "/penelitian/publikasi", icon: "", isVisible: true, sortOrder: 1, target: "_self" },
    { id: 52, label: "Repository", labelEn: "Repository", href: "/penelitian/repository", icon: "", isVisible: true, sortOrder: 2, target: "_self" },
  ]},
  { id: 6, label: "Kontak", labelEn: "Contact", href: "#footer", icon: "", isVisible: true, sortOrder: 6, target: "_self", children: [] },
];

export default function Navbar() {
  const { lang } = useLang();
  const [mobileOpen, setMobileOpen] = useState(false);
  const [menus, setMenus] = useState<MenuItem[]>(FALLBACK_MENUS as MenuItem[]);

  useEffect(() => {
    menuApi.tree().then(res => {
      if (res.success && res.data && (res.data as MenuItem[]).length > 0) {
        setMenus(res.data as MenuItem[]);
      }
    }).catch(() => { /* keep fallback */ });
  }, []);

  const label = (item: MenuItem) => lang === "en" && item.labelEn ? item.labelEn : item.label;

  // Separate PMB link if present
  const pmbItem = menus.find(m => m.href?.includes("pmb") || m.label?.toLowerCase().includes("pmb"));
  const navItems = menus.filter(m => !m.href?.includes("pmb") && !m.label?.toLowerCase().includes("pmb"));

  return (
    <>
      <header style={S.header}>
        <div style={S.inner}>
          {/* Logo */}
          <a href="/" style={{ display: "flex", alignItems: "center", gap: 13, flexShrink: 0, textDecoration: "none" }}>
            <div style={S.logoIcon}>FT</div>
            <div>
              <div style={{ fontFamily: "var(--font-sora,sans-serif)", fontSize: "1.05rem", fontWeight: 700, color: "#fff" }}>FTIK UNISMU</div>
              <div style={{ fontSize: "0.68rem", color: "var(--gray-200)", marginTop: 1 }}>Univ. Islam Dr Khez Muttaqien</div>
            </div>
          </a>

          {/* Desktop Nav */}
          <nav style={{ marginLeft: "auto", display: "flex", alignItems: "center", gap: 3 }} className="hidden md:flex">
            {pmbItem && (
              <a href={pmbItem.href} target={pmbItem.target || "_self"} style={S.pmb}>⭐ {label(pmbItem)}</a>
            )}
            {navItems.map((item) => (
              <div key={item.id} style={{ position: "relative" }} className="nav-item">
                {(!item.children || item.children.length === 0) ? (
                  <a href={item.href} target={item.target || "_self"} style={S.navLink}
                    onMouseEnter={e => Object.assign((e.currentTarget as HTMLElement).style, { background: "rgba(255,255,255,0.08)", color: "#fff" })}
                    onMouseLeave={e => Object.assign((e.currentTarget as HTMLElement).style, { background: "transparent", color: "var(--gray-200)" })}>
                    {item.icon && <span>{item.icon}</span>}
                    {label(item)}
                  </a>
                ) : (
                  <button style={S.navLink as React.CSSProperties}
                    onMouseEnter={e => Object.assign((e.currentTarget as HTMLElement).style, { background: "rgba(255,255,255,0.08)", color: "#fff" })}
                    onMouseLeave={e => Object.assign((e.currentTarget as HTMLElement).style, { background: "transparent", color: "var(--gray-200)" })}>
                    {item.icon && <span>{item.icon}</span>}
                    {label(item)} <ChevronDown size={12} />
                  </button>
                )}
                {item.children && item.children.length > 0 && (
                  <div className="nav-dropdown" style={S.dropdown}>
                    {item.children.map((c) => (
                      <a key={c.id} href={c.href} target={c.target || "_self"} style={S.ddLink}
                        onMouseEnter={e => Object.assign((e.currentTarget as HTMLElement).style, { background: "rgba(255,255,255,0.07)", color: "#fff", paddingLeft: "22px" })}
                        onMouseLeave={e => Object.assign((e.currentTarget as HTMLElement).style, { background: "transparent", color: "var(--gray-200)", paddingLeft: "18px" })}>
                        <span style={{ width: 6, height: 6, borderRadius: "50%", background: "var(--sky)", flexShrink: 0 }} />
                        {c.icon && <span>{c.icon}</span>}
                        {lang === "en" && c.labelEn ? c.labelEn : c.label}
                      </a>
                    ))}
                  </div>
                )}
              </div>
            ))}
          </nav>

          {/* Hamburger */}
          <button onClick={() => setMobileOpen(!mobileOpen)} style={{ marginLeft: "auto", background: "rgba(255,255,255,0.08)", border: "none", borderRadius: 8, width: 40, height: 40, display: "flex", alignItems: "center", justifyContent: "center", cursor: "pointer", color: "#fff" }} className="md:hidden">
            {mobileOpen ? <X size={20} /> : <Menu size={20} />}
          </button>
        </div>
      </header>

      {/* Mobile Menu */}
      {mobileOpen && (
        <div style={{ position: "fixed", inset: 0, zIndex: 999, background: "var(--navy-mid)", padding: "80px 28px 40px", overflowY: "auto" }}>
          <button onClick={() => setMobileOpen(false)} style={{ position: "absolute", top: 20, right: 20, width: 40, height: 40, borderRadius: 8, background: "rgba(255,255,255,0.08)", border: "none", color: "#fff", cursor: "pointer", fontSize: "1.2rem" }}>✕</button>
          {menus.map((item) => (
            <div key={item.id}>
              <a href={item.href} target={item.target || "_self"} onClick={() => setMobileOpen(false)}
                style={{ display: "block", padding: "14px 0", color: "var(--gray-200)", fontSize: "1rem", fontWeight: item.children?.length ? 700 : 500, borderBottom: "1px solid rgba(255,255,255,0.06)", textDecoration: "none" }}>
                {item.icon && <span style={{ marginRight: 8 }}>{item.icon}</span>}
                {label(item)}
              </a>
              {item.children?.map((c) => (
                <a key={c.id} href={c.href} target={c.target || "_self"} onClick={() => setMobileOpen(false)}
                  style={{ display: "block", padding: "10px 0 10px 20px", color: "rgba(255,255,255,0.55)", fontSize: "0.88rem", borderBottom: "1px solid rgba(255,255,255,0.04)", textDecoration: "none" }}>
                  ▸ {lang === "en" && c.labelEn ? c.labelEn : c.label}
                </a>
              ))}
            </div>
          ))}
        </div>
      )}
    </>
  );
}
