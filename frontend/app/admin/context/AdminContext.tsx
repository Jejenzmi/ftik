"use client";
import React, { createContext, useContext, useState, ReactNode } from "react";

interface AdminCtx {
  sidebarOpen: boolean;
  setSidebarOpen: (v: boolean) => void;
  activeMenu: string;
  setActiveMenu: (v: string) => void;
  toast: { msg: string; type: "success" | "error" | "info" } | null;
  showToast: (msg: string, type?: "success" | "error" | "info") => void;
}

const AdminContext = createContext<AdminCtx>({
  sidebarOpen: true,
  setSidebarOpen: () => {},
  activeMenu: "dashboard",
  setActiveMenu: () => {},
  toast: null,
  showToast: () => {},
});

export function AdminProvider({ children }: { children: ReactNode }) {
  const [sidebarOpen, setSidebarOpen] = useState(true);
  const [activeMenu, setActiveMenu] = useState("dashboard");
  const [toast, setToast] = useState<AdminCtx["toast"]>(null);

  const showToast = (msg: string, type: "success" | "error" | "info" = "success") => {
    setToast({ msg, type });
    setTimeout(() => setToast(null), 3200);
  };

  return (
    <AdminContext.Provider value={{ sidebarOpen, setSidebarOpen, activeMenu, setActiveMenu, toast, showToast }}>
      {children}
    </AdminContext.Provider>
  );
}

export const useAdmin = () => useContext(AdminContext);
