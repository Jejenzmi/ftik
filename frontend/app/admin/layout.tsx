"use client";
import { useEffect } from "react";
import { usePathname, useRouter } from "next/navigation";
import { AdminProvider, useAdmin } from "./context/AdminContext";
import { AuthProvider, useAuth } from "./context/AuthContext";
import Sidebar from "./components/Sidebar";
import AdminHeader from "./components/AdminHeader";

function ProtectedContent({ children }: { children: React.ReactNode }) {
  const { isAuthenticated, isLoading } = useAuth();
  const { sidebarOpen } = useAdmin();
  const router = useRouter();
  const pathname = usePathname();

  useEffect(() => {
    if (!isLoading && !isAuthenticated && pathname !== "/admin/login") {
      router.push("/admin/login");
    }
  }, [isAuthenticated, isLoading, pathname]);

  if (pathname === "/admin/login") return <>{children}</>;

  if (isLoading) {
    return (
      <div style={{ minHeight: "100vh", background: "#f4f7fc", display: "flex", alignItems: "center", justifyContent: "center" }}>
        <div style={{ textAlign: "center" }}>
          <div style={{ width: 48, height: 48, border: "3px solid #dde4f0", borderTopColor: "#2563eb", borderRadius: "50%", animation: "spin .7s linear infinite", margin: "0 auto 16px" }} />
          <div style={{ fontFamily: "'Sora',sans-serif", fontWeight: 700, color: "#08112a" }}>Memuat Admin Panel...</div>
        </div>
        <style>{`@keyframes spin{to{transform:rotate(360deg)}}`}</style>
      </div>
    );
  }

  if (!isAuthenticated) return null;

  return (
    <div style={{ display: "flex", minHeight: "100vh", background: "#f4f7fc" }}>
      <Sidebar />
      <div style={{ flex: 1, display: "flex", flexDirection: "column", minWidth: 0, marginLeft: sidebarOpen ? 260 : 0, transition: "margin-left .25s ease" }}>
        <AdminHeader />
        <main style={{ flex: 1, padding: "28px 32px", overflowY: "auto", minHeight: "calc(100vh - 64px)" }}>
          {children}
        </main>
      </div>
    </div>
  );
}

export default function AdminLayout({ children }: { children: React.ReactNode }) {
  return (
    <AuthProvider>
      <AdminProvider>
        <ProtectedContent>{children}</ProtectedContent>
      </AdminProvider>
    </AuthProvider>
  );
}
