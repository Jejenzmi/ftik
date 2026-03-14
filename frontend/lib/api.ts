// ─── Central API Client for FTIK UNISMU ─────────────────────────────────────
// All communication with the Express backend goes through this file.

const API_BASE = process.env.NEXT_PUBLIC_API_URL || "http://localhost:5000/api";

// ─── Token storage (localStorage) ───────────────────────────────────────────
export const tokenStore = {
  get: (): string | null => {
    if (typeof window === "undefined") return null;
    return localStorage.getItem("ftik_access_token");
  },
  set: (token: string) => {
    if (typeof window !== "undefined") localStorage.setItem("ftik_access_token", token);
  },
  clear: () => {
    if (typeof window !== "undefined") {
      localStorage.removeItem("ftik_access_token");
      localStorage.removeItem("ftik_user");
    }
  },
};

export const userStore = {
  get: () => {
    if (typeof window === "undefined") return null;
    try { return JSON.parse(localStorage.getItem("ftik_user") || "null"); } catch { return null; }
  },
  set: (user: unknown) => {
    if (typeof window !== "undefined") localStorage.setItem("ftik_user", JSON.stringify(user));
  },
};

// ─── Core fetch wrapper ──────────────────────────────────────────────────────
interface FetchOptions extends RequestInit {
  skipAuth?: boolean;
  isFormData?: boolean;
}

export async function apiFetch<T = unknown>(
  endpoint: string,
  options: FetchOptions = {}
): Promise<{ success: boolean; data?: T; message?: string; errors?: unknown }> {
  const { skipAuth = false, isFormData = false, ...fetchOptions } = options;

  const headers: Record<string, string> = {};

  if (!isFormData) {
    headers["Content-Type"] = "application/json";
  }

  if (!skipAuth) {
    const token = tokenStore.get();
    if (token) headers["Authorization"] = `Bearer ${token}`;
  }

  const response = await fetch(`${API_BASE}${endpoint}`, {
    ...fetchOptions,
    headers: { ...headers, ...(fetchOptions.headers as Record<string, string>) },
    credentials: "include", // for refresh token cookie
  });

  // If 401 and we have a refresh token cookie, attempt refresh
  if (response.status === 401 && !skipAuth) {
    const refreshed = await tryRefresh();
    if (refreshed) {
      // Retry original request with new token
      headers["Authorization"] = `Bearer ${tokenStore.get()}`;
      const retry = await fetch(`${API_BASE}${endpoint}`, {
        ...fetchOptions,
        headers,
        credentials: "include",
      });
      return retry.json();
    } else {
      // Refresh failed – redirect to login
      tokenStore.clear();
      if (typeof window !== "undefined") window.location.href = "/admin/login";
      return { success: false, message: "Session expired" };
    }
  }

  const data = await response.json();
  return data;
}

async function tryRefresh(): Promise<boolean> {
  try {
    const res = await fetch(`${API_BASE}/auth/refresh`, {
      method: "POST",
      credentials: "include",
    });
    if (res.ok) {
      const data = await res.json();
      if (data.success && data.data?.accessToken) {
        tokenStore.set(data.data.accessToken);
        return true;
      }
    }
  } catch { /* ignore */ }
  return false;
}

// ─── AUTH ────────────────────────────────────────────────────────────────────
export const authApi = {
  login: (username: string, password: string) =>
    apiFetch("/auth/login", {
      method: "POST",
      body: JSON.stringify({ username, password }),
      skipAuth: true,
    }),

  logout: () => apiFetch("/auth/logout", { method: "POST" }),

  me: () => apiFetch("/auth/me"),

  changePassword: (currentPassword: string, newPassword: string) =>
    apiFetch("/auth/change-password", {
      method: "PUT",
      body: JSON.stringify({ currentPassword, newPassword }),
    }),
};

// ─── NEWS ─────────────────────────────────────────────────────────────────────
export type NewsStatus = "DRAFT" | "PUBLISH" | "ARCHIVED";

export interface NewsItem {
  id: number; title: string; titleEn?: string; slug: string;
  excerpt?: string; thumbnail?: string; category: string; status: NewsStatus;
  featured: boolean; viewCount: number; publishedAt?: string;
  createdAt: string; author?: { id: number; fullName: string };
}

export const newsApi = {
  list: (params: Record<string, string | number> = {}) => {
    const qs = new URLSearchParams(params as Record<string, string>).toString();
    return apiFetch<{ items: NewsItem[]; pagination: Pagination }>(`/news?${qs}`, { skipAuth: true });
  },

  get: (slug: string) =>
    apiFetch<NewsItem>(`/news/${slug}`, { skipAuth: true }),

  categories: () =>
    apiFetch<{ category: string; count: number }[]>("/news/categories", { skipAuth: true }),

  // Admin
  create: (formData: FormData) =>
    apiFetch("/admin/news", { method: "POST", body: formData, isFormData: true }),

  update: (id: number, formData: FormData) =>
    apiFetch(`/admin/news/${id}`, { method: "PUT", body: formData, isFormData: true }),

  delete: (id: number) =>
    apiFetch(`/admin/news/${id}`, { method: "DELETE" }),

  toggleStatus: (id: number, status: NewsStatus) =>
    apiFetch(`/admin/news/${id}/status`, {
      method: "PATCH",
      body: JSON.stringify({ status }),
    }),
};

// ─── ANNOUNCEMENTS ───────────────────────────────────────────────────────────
export const announcementApi = {
  list: (params: Record<string, string> = {}) => {
    const qs = new URLSearchParams(params).toString();
    return apiFetch(`/announcements?${qs}`, { skipAuth: true });
  },

  get: (id: number) =>
    apiFetch(`/announcements/${id}`, { skipAuth: true }),

  create: (formData: FormData) =>
    apiFetch("/admin/announcements", { method: "POST", body: formData, isFormData: true }),

  update: (id: number, data: Record<string, unknown>) =>
    apiFetch(`/admin/announcements/${id}`, { method: "PUT", body: JSON.stringify(data) }),

  delete: (id: number) =>
    apiFetch(`/admin/announcements/${id}`, { method: "DELETE" }),

  toggleStatus: (id: number) =>
    apiFetch(`/admin/announcements/${id}/status`, { method: "PATCH" }),
};

// ─── MEDIA ───────────────────────────────────────────────────────────────────
export interface MediaItem {
  id: number; filename: string; originalName: string;
  mimeType: string; size: number; url: string; type: string;
  width?: number; height?: number; alt?: string; folder: string; createdAt: string;
}

export const mediaApi = {
  list: (params: Record<string, string> = {}) => {
    const qs = new URLSearchParams(params).toString();
    return apiFetch<{ items: MediaItem[]; pagination: Pagination }>(`/admin/media?${qs}`);
  },

  stats: () => apiFetch("/admin/media/stats"),

  upload: (file: File, folder = "general", onProgress?: (p: number) => void) => {
    const formData = new FormData();
    formData.append("file", file);
    // XHR for progress tracking
    if (onProgress) {
      return new Promise<{ success: boolean; data?: MediaItem; message?: string }>((resolve, reject) => {
        const xhr = new XMLHttpRequest();
        xhr.open("POST", `${API_BASE}/admin/media/upload?folder=${folder}`);
        const token = tokenStore.get();
        if (token) xhr.setRequestHeader("Authorization", `Bearer ${token}`);
        xhr.upload.onprogress = (e) => { if (e.lengthComputable) onProgress(Math.round((e.loaded / e.total) * 100)); };
        xhr.onload = () => resolve(JSON.parse(xhr.responseText));
        xhr.onerror = () => reject(new Error("Upload failed"));
        xhr.send(formData);
      });
    }
    return apiFetch<MediaItem>(`/admin/media/upload?folder=${folder}`, {
      method: "POST", body: formData, isFormData: true,
    });
  },

  uploadMultiple: (files: File[], folder = "general") => {
    const formData = new FormData();
    files.forEach(f => formData.append("files", f));
    return apiFetch(`/admin/media/upload-multiple?folder=${folder}`, {
      method: "POST", body: formData, isFormData: true,
    });
  },

  update: (id: number, data: { alt?: string; caption?: string }) =>
    apiFetch(`/admin/media/${id}`, { method: "PUT", body: JSON.stringify(data) }),

  delete: (id: number) => apiFetch(`/admin/media/${id}`, { method: "DELETE" }),

  bulkDelete: (ids: number[]) =>
    apiFetch("/admin/media/bulk", { method: "DELETE", body: JSON.stringify({ ids }) }),
};

// ─── MENUS ───────────────────────────────────────────────────────────────────
export interface MenuItem {
  id: number; label: string; labelEn?: string; href: string;
  icon?: string; parentId?: number; sortOrder: number;
  target: string; isVisible: boolean;
  children?: MenuItem[];
}

export const menuApi = {
  tree: () => apiFetch<MenuItem[]>("/menus", { skipAuth: true }),
  list: () => apiFetch<MenuItem[]>("/admin/menus"),
  create: (data: Partial<MenuItem>) => apiFetch("/admin/menus", { method: "POST", body: JSON.stringify(data) }),
  update: (id: number, data: Partial<MenuItem>) => apiFetch(`/admin/menus/${id}`, { method: "PUT", body: JSON.stringify(data) }),
  delete: (id: number) => apiFetch(`/admin/menus/${id}`, { method: "DELETE" }),
  toggle: (id: number) => apiFetch(`/admin/menus/${id}/toggle`, { method: "PATCH" }),
  reorder: (items: { id: number; sortOrder: number }[]) =>
    apiFetch("/admin/menus/reorder", { method: "PATCH", body: JSON.stringify({ items }) }),
};

// ─── EXTERNAL LINKS ──────────────────────────────────────────────────────────
export interface LinkItem {
  id: number; title: string; url: string; description?: string;
  icon?: string; category: string; isActive: boolean;
  sortOrder: number; clickCount: number; createdAt: string;
}

export const linkApi = {
  list: (params: Record<string, string> = {}) => {
    const qs = new URLSearchParams(params).toString();
    return apiFetch<{ items: LinkItem[] }>(`/links?${qs}`, { skipAuth: true });
  },
  create: (data: Partial<LinkItem>) => apiFetch("/admin/links", { method: "POST", body: JSON.stringify(data) }),
  update: (id: number, data: Partial<LinkItem>) => apiFetch(`/admin/links/${id}`, { method: "PUT", body: JSON.stringify(data) }),
  delete: (id: number) => apiFetch(`/admin/links/${id}`, { method: "DELETE" }),
  trackClick: (id: number) => apiFetch(`/links/${id}/click`, { method: "POST", skipAuth: true }),
};

// ─── STUDY PROGRAMS ──────────────────────────────────────────────────────────
export interface StudyProgram {
  id: number; name: string; nameEn: string; slug: string;
  level: string; accreditation: string; headName?: string;
  description?: string; descriptionEn?: string;
  icon?: string; color?: string; studentCount: number; isActive: boolean; vision?: string; mission?: string;
}

export const programApi = {
  list: () => apiFetch<StudyProgram[]>("/study-programs", { skipAuth: true }),
  get: (slug: string) => apiFetch<StudyProgram>(`/study-programs/${slug}`, { skipAuth: true }),
  update: (id: number, data: Partial<StudyProgram>) =>
    apiFetch(`/admin/study-programs/${id}`, { method: "PUT", body: JSON.stringify(data) }),
};

// ─── SETTINGS ────────────────────────────────────────────────────────────────
export const settingsApi = {
  get: (group?: string) => {
    const qs = group ? `?group=${group}` : "";
    return apiFetch<Record<string, Record<string, string>>>(`/settings${qs}`, { skipAuth: true });
  },
  update: (data: Record<string, string>) =>
    apiFetch("/admin/settings", { method: "PUT", body: JSON.stringify(data) }),
};

// ─── GALLERY ─────────────────────────────────────────────────────────────────
export const galleryApi = {
  list: (params: Record<string, string> = {}) => {
    const qs = new URLSearchParams(params).toString();
    return apiFetch(`/gallery?${qs}`, { skipAuth: true });
  },
  create: (formData: FormData) =>
    apiFetch("/admin/gallery", { method: "POST", body: formData, isFormData: true }),
  delete: (id: number) => apiFetch(`/admin/gallery/${id}`, { method: "DELETE" }),
};

// ─── DASHBOARD ───────────────────────────────────────────────────────────────
export const dashboardApi = {
  stats: () => apiFetch("/admin/dashboard"),
};

// ─── USERS ───────────────────────────────────────────────────────────────────
export const userApi = {
  list: () => apiFetch("/admin/users"),
  create: (data: Record<string, string>) => apiFetch("/admin/users", { method: "POST", body: JSON.stringify(data) }),
  update: (id: number, data: Record<string, unknown>) =>
    apiFetch(`/admin/users/${id}`, { method: "PUT", body: JSON.stringify(data) }),
  delete: (id: number) => apiFetch(`/admin/users/${id}`, { method: "DELETE" }),
};

// ─── ACTIVITY LOG ─────────────────────────────────────────────────────────────
export const activityApi = {
  list: (params: Record<string, string> = {}) => {
    const qs = new URLSearchParams({ limit: "20", ...params }).toString();
    return apiFetch(`/admin/activity-log?${qs}`);
  },
};

// ─── CONTACT MESSAGES ────────────────────────────────────────────────────────
export const contactApi = {
  submit: (data: { nama: string; email: string; phone?: string; keperluan?: string; pesan: string }) =>
    apiFetch("/contact", { method: "POST", body: JSON.stringify(data), skipAuth: true }),
  list: () =>
    apiFetch("/admin/contact-messages"),
  markRead: (id: number) =>
    apiFetch(`/admin/contact-messages/${id}/read`, { method: "PATCH" }),
};

// ─── PAGE TRACKING (public) ──────────────────────────────────────────────────
export const trackPageView = (path: string) =>
  apiFetch("/track", { method: "POST", body: JSON.stringify({ path }), skipAuth: true });

// ─── Types ───────────────────────────────────────────────────────────────────
export interface Pagination {
  page: number; limit: number; total: number;
  totalPages: number; hasNext: boolean; hasPrev: boolean;
}
