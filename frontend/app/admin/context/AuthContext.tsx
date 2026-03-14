"use client";
import React, { createContext, useContext, useState, useEffect, ReactNode } from "react";
import { authApi, tokenStore, userStore } from "../../../lib/api";
import { useRouter } from "next/navigation";

interface AdminUser {
  id: number; username: string; email: string;
  fullName: string; role: string; avatar?: string;
}

interface AuthCtx {
  user: AdminUser | null;
  isLoading: boolean;
  isAuthenticated: boolean;
  login: (username: string, password: string) => Promise<{ success: boolean; message?: string }>;
  logout: () => Promise<void>;
}

const AuthContext = createContext<AuthCtx>({
  user: null, isLoading: true, isAuthenticated: false,
  login: async () => ({ success: false }),
  logout: async () => {},
});

export function AuthProvider({ children }: { children: ReactNode }) {
  const [user, setUser] = useState<AdminUser | null>(null);
  const [isLoading, setIsLoading] = useState(true);
  const router = useRouter();

  useEffect(() => {
    // Restore session from localStorage
    const storedUser = userStore.get();
    const token = tokenStore.get();
    if (storedUser && token) {
      setUser(storedUser);
      // Verify token is still valid
      authApi.me().then((res) => {
        if (res.success && res.data) {
          setUser(res.data as AdminUser);
          userStore.set(res.data);
        } else {
          tokenStore.clear();
          setUser(null);
          router.push("/admin/login");
        }
        setIsLoading(false);
      });
    } else {
      setIsLoading(false);
    }
  }, []);

  const login = async (username: string, password: string) => {
    const res = await authApi.login(username, password);
    if (res.success && res.data) {
      const { accessToken, user: userData } = res.data as { accessToken: string; user: AdminUser };
      tokenStore.set(accessToken);
      userStore.set(userData);
      setUser(userData);
      return { success: true };
    }
    return { success: false, message: res.message || "Login gagal" };
  };

  const logout = async () => {
    await authApi.logout();
    tokenStore.clear();
    setUser(null);
    router.push("/admin/login");
  };

  return (
    <AuthContext.Provider value={{ user, isLoading, isAuthenticated: !!user, login, logout }}>
      {children}
    </AuthContext.Provider>
  );
}

export const useAuth = () => useContext(AuthContext);
