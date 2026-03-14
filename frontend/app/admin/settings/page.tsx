"use client";
import { useState, useEffect } from "react";
import { settingsApi } from "../../../lib/api";
import { useAdmin } from "../context/AdminContext";
import { PageHeader, Btn, Input, Textarea } from "../components/UI";

type Tab = "general"|"social"|"seo"|"appearance"|"profile";

export default function SettingsPage() {
  const { showToast } = useAdmin();
  const [tab, setTab] = useState<Tab>("general");
  const [settings, setSettings] = useState<Record<string, string>>({});
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);

  useEffect(() => {
    settingsApi.get().then(res => {
      if (res.success && res.data) {
        const flat: Record<string, string> = {};
        Object.values(res.data as Record<string, Record<string, string>>).forEach(group =>
          Object.entries(group).forEach(([k, v]) => { flat[k] = v; })
        );
        setSettings(flat);
      }
      setLoading(false);
    });
  }, []);

  const set = (key: string, value: string) => setSettings(s => ({ ...s, [key]: value }));
  const g = (key: string) => settings[key] ?? "";

  const handleSave = async () => {
    setSaving(true);
    const res = await settingsApi.update(settings);
    if (res.success) showToast("Pengaturan disimpan", "success");
    else showToast(res.message ?? "Gagal menyimpan", "error");
    setSaving(false);
  };

  const TABS: { id: Tab; label: string; icon: string }[] = [
    { id: "general", label: "Umum", icon: "⚙️" },
    { id: "social", label: "Media Sosial", icon: "📱" },
    { id: "seo", label: "SEO", icon: "🔍" },
    { id: "appearance", label: "Tampilan", icon: "🎨" },
    { id: "profile", label: "Profil Dekan", icon: "👤" },
  ];

  if (loading) return <div style={{ textAlign: "center", padding: 60, color: "#6b7fa8" }}>⏳ Memuat pengaturan...</div>;

  return (
    <div>
      <PageHeader title="⚙️ Pengaturan Website" subtitle="Konfigurasi global website FTIK UNISMU"
        action={<Btn onClick={handleSave} loading={saving}>💾 Simpan Semua</Btn>} />

      <div style={{ display: "flex", gap: 24 }}>
        {/* Tab sidebar */}
        <div style={{ width: 200, flexShrink: 0 }}>
          {TABS.map(t => (
            <button key={t.id} onClick={() => setTab(t.id)}
              style={{ display: "flex", alignItems: "center", gap: 10, width: "100%", padding: "11px 16px", borderRadius: 11, border: "none", background: tab === t.id ? "#eff6ff" : "transparent", color: tab === t.id ? "#2563eb" : "#374a7a", cursor: "pointer", fontSize: "0.83rem", fontWeight: tab === t.id ? 700 : 500, marginBottom: 4, textAlign: "left" }}>
              {t.icon} {t.label}
            </button>
          ))}
        </div>

        {/* Content */}
        <div style={{ flex: 1, background: "#fff", borderRadius: 16, border: "1px solid #e8edf8", padding: 28 }}>
          {tab === "general" && (
            <div style={{ display: "flex", flexDirection: "column", gap: 16 }}>
              <h3 style={{ fontFamily: "'Sora',sans-serif", fontWeight: 700, color: "#08112a", marginBottom: 4 }}>⚙️ Informasi Umum</h3>
              <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 16 }}>
                <Input label="Nama Website" value={g("site_name")} onChange={v => set("site_name", v)} />
                <Input label="Tagline" value={g("site_tagline")} onChange={v => set("site_tagline", v)} />
                <Input label="Email Kontak" type="email" value={g("site_email")} onChange={v => set("site_email", v)} />
                <Input label="Nomor Telepon" value={g("site_phone")} onChange={v => set("site_phone", v)} />
              </div>
              <Textarea label="Alamat Lengkap" value={g("site_address")} onChange={v => set("site_address", v)} rows={3} />
              <Input label="Teks Footer" value={g("site_footer")} onChange={v => set("site_footer", v)} />
            </div>
          )}

          {tab === "social" && (
            <div style={{ display: "flex", flexDirection: "column", gap: 16 }}>
              <h3 style={{ fontFamily: "'Sora',sans-serif", fontWeight: 700, color: "#08112a", marginBottom: 4 }}>📱 Media Sosial</h3>
              {[
                { key: "social_instagram", label: "Instagram URL", icon: "📸" },
                { key: "social_facebook",  label: "Facebook URL",  icon: "👍" },
                { key: "social_youtube",   label: "YouTube URL",   icon: "▶️" },
                { key: "social_whatsapp",  label: "Nomor WhatsApp (tanpa +)", icon: "💬" },
              ].map(({ key, label, icon }) => (
                <Input key={key} label={`${icon} ${label}`} value={g(key)} onChange={v => set(key, v)} placeholder={key.includes("social") && !key.includes("whatsapp") ? "https://" : "628123..."} />
              ))}
            </div>
          )}

          {tab === "seo" && (
            <div style={{ display: "flex", flexDirection: "column", gap: 16 }}>
              <h3 style={{ fontFamily: "'Sora',sans-serif", fontWeight: 700, color: "#08112a", marginBottom: 4 }}>🔍 SEO & Meta Tags</h3>
              <Input label="Meta Title" value={g("meta_title")} onChange={v => set("meta_title", v)} />
              <Textarea label="Meta Description" value={g("meta_description")} onChange={v => set("meta_description", v)} rows={3} />
              <Input label="Keywords (pisahkan koma)" value={g("meta_keywords")} onChange={v => set("meta_keywords", v)} />
              {/* Google preview */}
              <div style={{ background: "#f8faff", borderRadius: 12, padding: 16, border: "1px solid #e8edf8" }}>
                <div style={{ fontSize: "0.73rem", fontWeight: 700, color: "#374a7a", marginBottom: 10, textTransform: "uppercase" }}>Preview Google Search</div>
                <div style={{ background: "#fff", padding: 14, borderRadius: 8, border: "1px solid #e8edf8" }}>
                  <div style={{ fontSize: "0.85rem", color: "#1a0dab", fontWeight: 600, marginBottom: 3 }}>{g("meta_title") || "Judul halaman..."}</div>
                  <div style={{ fontSize: "0.72rem", color: "#006621", marginBottom: 4 }}>https://ftik.unismu.ac.id</div>
                  <div style={{ fontSize: "0.78rem", color: "#545454", lineHeight: 1.5 }}>{(g("meta_description") || "Deskripsi halaman...").slice(0, 155)}</div>
                </div>
              </div>
            </div>
          )}

          {tab === "appearance" && (
            <div style={{ display: "flex", flexDirection: "column", gap: 16 }}>
              <h3 style={{ fontFamily: "'Sora',sans-serif", fontWeight: 700, color: "#08112a", marginBottom: 4 }}>🎨 Tampilan</h3>
              {[
                { key: "primary_color", label: "Warna Utama (biru)" },
                { key: "accent_color",  label: "Warna Aksen (gold)" },
                { key: "navy_color",    label: "Warna Navy (dark)" },
              ].map(({ key, label }) => (
                <div key={key} style={{ display: "flex", alignItems: "center", gap: 16 }}>
                  <input type="color" value={g(key) || "#2563eb"} onChange={e => set(key, e.target.value)}
                    style={{ width: 48, height: 40, borderRadius: 9, border: "1.5px solid #dde4f0", cursor: "pointer", padding: 4 }} />
                  <div>
                    <div style={{ fontSize: "0.82rem", fontWeight: 600, color: "#374a7a" }}>{label}</div>
                    <div style={{ fontSize: "0.72rem", color: "#6b7fa8" }}>{g(key)}</div>
                  </div>
                </div>
              ))}
            </div>
          )}

          {tab === "profile" && (
            <div style={{ display: "flex", flexDirection: "column", gap: 16 }}>
              <h3 style={{ fontFamily: "'Sora',sans-serif", fontWeight: 700, color: "#08112a", marginBottom: 4 }}>👤 Profil Dekan</h3>
              <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 16 }}>
                <Input label="Nama Dekan" value={g("dean_name")} onChange={v => set("dean_name", v)} />
                <Input label="Jabatan" value={g("dean_title")} onChange={v => set("dean_title", v)} />
              </div>
              <Textarea label="Kata Pengantar (Bahasa Indonesia)" value={g("dean_foreword_id")} onChange={v => set("dean_foreword_id", v)} rows={6} />
              <Textarea label="Kata Pengantar (English)" value={g("dean_foreword_en")} onChange={v => set("dean_foreword_en", v)} rows={6} />
            </div>
          )}

          <div style={{ marginTop: 24, paddingTop: 20, borderTop: "1px solid #f0f4ff", display: "flex", justifyContent: "flex-end" }}>
            <Btn onClick={handleSave} loading={saving}>💾 Simpan Perubahan</Btn>
          </div>
        </div>
      </div>
    </div>
  );
}
