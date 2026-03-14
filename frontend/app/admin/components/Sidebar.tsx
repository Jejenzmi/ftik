"use client";
import { useAdmin } from "../context/AdminContext";
import Link from "next/link";
import { usePathname } from "next/navigation";

const NAV_GROUPS = [
  {
    label: "UTAMA",
    items: [
      { href: "/admin", icon: "⊞", label: "Dashboard" },
      { href: "/admin/news", icon: "📰", label: "Berita & Artikel" },
      { href: "/admin/announcements", icon: "📣", label: "Pengumuman" },
    ],
  },
  {
    label: "KONTEN",
    items: [
      { href: "/admin/media", icon: "🗂", label: "Media Library" },
      { href: "/admin/gallery", icon: "🖼️", label: "Kelola Galeri" },
      { href: "/admin/programs", icon: "🎓", label: "Program Studi" },
      { href: "/admin/menu", icon: "☰", label: "Kelola Menu" },
      { href: "/admin/links", icon: "🔗", label: "Hyperlink Eksternal" },
    ],
  },
  {
    label: "SISTEM",
    items: [
      { href: "/admin/contacts",  icon: "📬", label: "Pesan Kontak" },
      { href: "/admin/users",     icon: "👥", label: "Kelola Pengguna" },
      { href: "/admin/activity",  icon: "📊", label: "Activity Log" },
      { href: "/admin/settings",  icon: "⚙️", label: "Pengaturan" },
      { href: "/admin/profile",   icon: "👤", label: "Profil Saya" },
    ],
  },
];

export default function Sidebar() {
  const { sidebarOpen, setSidebarOpen } = useAdmin();
  const pathname = usePathname();

  return (
    <>
      {/* Overlay mobile */}
      {sidebarOpen && (
        <div
          className="fixed inset-0 bg-black/50 z-20 lg:hidden"
          onClick={() => setSidebarOpen(false)}
        />
      )}

      <aside
        style={{
          width: sidebarOpen ? 260 : 0,
          minWidth: sidebarOpen ? 260 : 0,
          background: "linear-gradient(180deg, #08112a 0%, #0b1a38 60%, #0d1f3c 100%)",
          borderRight: "1px solid rgba(255,255,255,0.06)",
          display: "flex",
          flexDirection: "column",
          transition: "width .25s ease, min-width .25s ease",
          overflow: "hidden",
          position: "fixed",
          top: 0,
          left: 0,
          bottom: 0,
          zIndex: 30,
          boxShadow: "4px 0 24px rgba(0,0,0,0.3)",
        }}
      >
        {/* Logo */}
        <div style={{ padding: "0 20px", height: 64, display: "flex", alignItems: "center", gap: 12, borderBottom: "1px solid rgba(255,255,255,0.07)", flexShrink: 0 }}>
          <div style={{ width: 38, height: 38, borderRadius: 10, background: "linear-gradient(135deg,#2563eb,#1b4590)", display: "flex", alignItems: "center", justifyContent: "center", fontWeight: 900, fontSize: "0.9rem", color: "#fff", flexShrink: 0, boxShadow: "0 4px 12px rgba(37,99,235,0.4)" }}>
            FT
          </div>
          <div style={{ overflow: "hidden" }}>
            <div style={{ fontFamily: "'Sora',sans-serif", fontWeight: 700, fontSize: "0.92rem", color: "#fff", whiteSpace: "nowrap" }}>FTIK UNISMU</div>
            <div style={{ fontSize: "0.64rem", color: "#6b7fa8", whiteSpace: "nowrap" }}>Admin Panel</div>
          </div>
        </div>

        {/* Admin badge */}
        <div style={{ margin: "16px 16px 8px", background: "rgba(37,99,235,0.12)", border: "1px solid rgba(37,99,235,0.25)", borderRadius: 10, padding: "10px 14px", display: "flex", alignItems: "center", gap: 10, flexShrink: 0 }}>
          <div style={{ width: 34, height: 34, borderRadius: "50%", background: "linear-gradient(135deg,#2563eb,#1b4590)", display: "flex", alignItems: "center", justifyContent: "center", fontSize: "0.8rem", fontWeight: 700, color: "#fff", flexShrink: 0 }}>AD</div>
          <div>
            <div style={{ fontSize: "0.78rem", fontWeight: 600, color: "#fff" }}>Administrator</div>
            <div style={{ fontSize: "0.65rem", color: "#6b7fa8" }}>admin@unismu.ac.id</div>
          </div>
          <div style={{ marginLeft: "auto", width: 8, height: 8, borderRadius: "50%", background: "#10b981", boxShadow: "0 0 6px #10b981", flexShrink: 0 }} />
        </div>

        {/* Nav */}
        <nav style={{ flex: 1, overflowY: "auto", padding: "8px 0 16px" }}>
          {NAV_GROUPS.map((group) => (
            <div key={group.label} style={{ marginBottom: 6 }}>
              <div style={{ padding: "10px 20px 4px", fontSize: "0.6rem", fontWeight: 700, letterSpacing: "2px", color: "#3d5080", textTransform: "uppercase" }}>
                {group.label}
              </div>
              {group.items.map((item) => {
                const active = pathname === item.href;
                return (
                  <Link key={item.href} href={item.href}
                    style={{
                      display: "flex", alignItems: "center", gap: 12,
                      padding: "10px 20px",
                      margin: "2px 10px",
                      borderRadius: 10,
                      textDecoration: "none",
                      fontSize: "0.84rem",
                      fontWeight: active ? 600 : 400,
                      color: active ? "#fff" : "#7a90b8",
                      background: active ? "linear-gradient(135deg,rgba(37,99,235,0.3),rgba(27,69,144,0.25))" : "transparent",
                      border: active ? "1px solid rgba(37,99,235,0.35)" : "1px solid transparent",
                      transition: "all .18s",
                      position: "relative",
                      whiteSpace: "nowrap",
                    }}
                    onMouseEnter={e => { if (!active) { (e.currentTarget as HTMLElement).style.background = "rgba(255,255,255,0.05)"; (e.currentTarget as HTMLElement).style.color = "#c8d4ea"; }}}
                    onMouseLeave={e => { if (!active) { (e.currentTarget as HTMLElement).style.background = "transparent"; (e.currentTarget as HTMLElement).style.color = "#7a90b8"; }}}
                  >
                    {active && (
                      <span style={{ position: "absolute", left: -10, top: "50%", transform: "translateY(-50%)", width: 3, height: 20, background: "#2563eb", borderRadius: "0 3px 3px 0" }} />
                    )}
                    <span style={{ fontSize: "1rem", flexShrink: 0 }}>{item.icon}</span>
                    <span style={{ overflow: "hidden", textOverflow: "ellipsis" }}>{item.label}</span>
                    {active && <span style={{ marginLeft: "auto", width: 6, height: 6, borderRadius: "50%", background: "#3b82f6", flexShrink: 0 }} />}
                  </Link>
                );
              })}
            </div>
          ))}
        </nav>

        {/* Footer */}
        <div style={{ padding: "12px 16px", borderTop: "1px solid rgba(255,255,255,0.06)", flexShrink: 0 }}>
          <Link href="/" target="_blank"
            style={{ display: "flex", alignItems: "center", gap: 10, padding: "9px 12px", borderRadius: 8, textDecoration: "none", color: "#7a90b8", fontSize: "0.78rem", background: "rgba(255,255,255,0.04)", transition: "all .18s" }}
            onMouseEnter={e => { (e.currentTarget as HTMLElement).style.color = "#fff"; (e.currentTarget as HTMLElement).style.background = "rgba(255,255,255,0.08)"; }}
            onMouseLeave={e => { (e.currentTarget as HTMLElement).style.color = "#7a90b8"; (e.currentTarget as HTMLElement).style.background = "rgba(255,255,255,0.04)"; }}
          >
            <span>🌐</span> Lihat Website
          </Link>
        </div>
      </aside>
    </>
  );
}
