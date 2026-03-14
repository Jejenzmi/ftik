"use client";
import { useState } from "react";
import { useAdmin } from "../context/AdminContext";
import { useAuth } from "../context/AuthContext";

export default function AdminHeader() {
  const { sidebarOpen, setSidebarOpen, toast } = useAdmin();
  const { user, logout } = useAuth();
  const [dropdownOpen, setDropdownOpen] = useState(false);

  return (
    <header style={{ height: 64, background: "#fff", borderBottom: "1px solid #e8edf8", display: "flex", alignItems: "center", padding: "0 24px", gap: 16, position: "sticky", top: 0, zIndex: 100, boxShadow: "0 1px 8px rgba(10,22,40,0.06)" }}>
      {/* Hamburger */}
      <button onClick={() => setSidebarOpen(!sidebarOpen)}
        style={{ background: "none", border: "none", cursor: "pointer", padding: 6, borderRadius: 8, color: "#374a7a" }}>
        <div style={{ width: 20, height: 2, background: "currentColor", marginBottom: 4 }} />
        <div style={{ width: 20, height: 2, background: "currentColor", marginBottom: 4 }} />
        <div style={{ width: 16, height: 2, background: "currentColor" }} />
      </button>

      {/* Brand */}
      <div style={{ fontFamily: "'Sora',sans-serif", fontWeight: 800, color: "#08112a", fontSize: "0.95rem" }}>
        FTIK <span style={{ color: "#2563eb" }}>Admin</span>
      </div>

      <div style={{ flex: 1 }} />

      {/* Preview site */}
      <a href="/" target="_blank"
        style={{ display: "flex", alignItems: "center", gap: 6, padding: "7px 14px", borderRadius: 9, border: "1px solid #dde4f0", color: "#374a7a", textDecoration: "none", fontSize: "0.78rem", fontWeight: 600 }}>
        🌐 Lihat Website
      </a>

      {/* User dropdown */}
      <div style={{ position: "relative" }}>
        <button onClick={() => setDropdownOpen(!dropdownOpen)}
          style={{ display: "flex", alignItems: "center", gap: 10, padding: "6px 12px", borderRadius: 10, border: "1px solid #e8edf8", background: "#f8faff", cursor: "pointer" }}>
          <div style={{ width: 32, height: 32, borderRadius: "50%", background: "linear-gradient(135deg,#2563eb,#1b4590)", display: "flex", alignItems: "center", justifyContent: "center", color: "#fff", fontWeight: 700, fontSize: "0.75rem" }}>
            {user?.fullName?.charAt(0) ?? "A"}
          </div>
          <div style={{ textAlign: "left" }}>
            <div style={{ fontSize: "0.78rem", fontWeight: 700, color: "#0b1a38" }}>{user?.fullName ?? "Admin"}</div>
            <div style={{ fontSize: "0.66rem", color: "#6b7fa8" }}>{user?.role ?? "ADMIN"}</div>
          </div>
          <span style={{ fontSize: "0.65rem", color: "#6b7fa8" }}>▼</span>
        </button>

        {dropdownOpen && (
          <div style={{ position: "absolute", right: 0, top: "calc(100% + 8px)", background: "#fff", borderRadius: 12, boxShadow: "0 12px 40px rgba(10,22,40,0.15)", border: "1px solid #e8edf8", minWidth: 180, zIndex: 200, overflow: "hidden" }}>
            <div style={{ padding: "12px 16px", borderBottom: "1px solid #f0f4ff" }}>
              <div style={{ fontSize: "0.78rem", fontWeight: 700, color: "#0b1a38" }}>{user?.email}</div>
              <div style={{ fontSize: "0.68rem", color: "#6b7fa8", marginTop: 2 }}>Logged in</div>
            </div>
            {[
              { icon: "⚙️", label: "Pengaturan", href: "/admin/settings" },
            ].map(item => (
              <a key={item.label} href={item.href}
                onClick={() => setDropdownOpen(false)}
                style={{ display: "flex", alignItems: "center", gap: 10, padding: "10px 16px", color: "#374a7a", textDecoration: "none", fontSize: "0.82rem", fontWeight: 500 }}
                onMouseEnter={e => (e.currentTarget.style.background = "#f8faff")}
                onMouseLeave={e => (e.currentTarget.style.background = "transparent")}>
                {item.icon} {item.label}
              </a>
            ))}
            <button
              onClick={async () => { setDropdownOpen(false); await logout(); }}
              style={{ display: "flex", alignItems: "center", gap: 10, padding: "10px 16px", color: "#dc2626", fontSize: "0.82rem", fontWeight: 600, background: "none", border: "none", width: "100%", cursor: "pointer", borderTop: "1px solid #fee2e2" }}
              onMouseEnter={e => (e.currentTarget.style.background = "#fff5f5")}
              onMouseLeave={e => (e.currentTarget.style.background = "transparent")}>
              🚪 Logout
            </button>
          </div>
        )}
      </div>

      {/* Toast */}
      {toast && (
        <div style={{ position: "fixed", bottom: 24, right: 24, padding: "12px 20px", borderRadius: 12, fontWeight: 600, fontSize: "0.82rem", zIndex: 9999, background: toast.type === "success" ? "#dcfce7" : toast.type === "error" ? "#fee2e2" : "#eff6ff", color: toast.type === "success" ? "#166534" : toast.type === "error" ? "#991b1b" : "#1e40af", boxShadow: "0 8px 30px rgba(0,0,0,0.12)", border: `1px solid ${toast.type === "success" ? "#86efac" : toast.type === "error" ? "#fca5a5" : "#bfdbfe"}` }}>
          {toast.type === "success" ? "✅" : toast.type === "error" ? "❌" : "ℹ️"} {toast.msg}
        </div>
      )}
    </header>
  );
}
