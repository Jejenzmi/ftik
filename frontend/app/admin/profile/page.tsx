"use client";
import { useState } from "react";
import { authApi } from "../../../lib/api";
import { PageHeader, Btn } from "../components/UI";
import { useAuth } from "../context/AuthContext";

export default function AdminProfilePage() {
  const { user } = useAuth();
  const [tab, setTab] = useState<"info"|"password">("info");
  const [saving, setSaving] = useState(false);
  const [msg, setMsg] = useState<{ type:"success"|"error"; text:string }|null>(null);
  const [pw, setPw] = useState({ currentPassword:"", newPassword:"", confirm:"" });

  const handleChangePassword = async () => {
    if (!pw.currentPassword || !pw.newPassword) return setMsg({ type:"error", text:"Isi semua field password" });
    if (pw.newPassword !== pw.confirm) return setMsg({ type:"error", text:"Konfirmasi password tidak cocok" });
    if (pw.newPassword.length < 8) return setMsg({ type:"error", text:"Password baru minimal 8 karakter" });
    setSaving(true); setMsg(null);
    try {
      const res = await authApi.changePassword(pw.currentPassword, pw.newPassword);
      if (res.success) {
        setMsg({ type:"success", text:"Password berhasil diubah!" });
        setPw({ currentPassword:"", newPassword:"", confirm:"" });
      } else {
        setMsg({ type:"error", text: res.message || "Gagal mengubah password" });
      }
    } catch { setMsg({ type:"error", text:"Terjadi kesalahan" }); }
    finally { setSaving(false); }
  };

  const roleColor: Record<string,string> = { SUPERADMIN:"#ef4444", ADMIN:"#2563eb", EDITOR:"#10b981" };
  const roleIcon: Record<string,string> = { SUPERADMIN:"👑", ADMIN:"🛡️", EDITOR:"✏️" };

  return (
    <div style={{ maxWidth:700 }}>
      <PageHeader title="👤 Profil Saya" sub="Informasi akun dan keamanan" />

      {/* Profile Card */}
      <div style={{ background:"linear-gradient(135deg,#08112a,#163360)", borderRadius:20, padding:"32px 36px", marginBottom:24, display:"flex", alignItems:"center", gap:24, flexWrap:"wrap" }}>
        <div style={{ width:80, height:80, borderRadius:20, background:"linear-gradient(135deg,#2563eb,#1b4590)", display:"flex", alignItems:"center", justifyContent:"center", color:"#fff", fontWeight:800, fontSize:"2rem", flexShrink:0, boxShadow:"0 8px 24px rgba(37,99,235,.4)" }}>
          {user?.fullName?.charAt(0) ?? "?"}
        </div>
        <div>
          <div style={{ fontFamily:"var(--font-sora,sans-serif)", fontSize:"1.4rem", fontWeight:800, color:"#fff", marginBottom:4 }}>{user?.fullName ?? "-"}</div>
          <div style={{ fontSize:".82rem", color:"rgba(255,255,255,.65)", marginBottom:10 }}>@{(user as any)?.username ?? "-"} · {user?.email ?? "-"}</div>
          <div style={{ display:"inline-flex", alignItems:"center", gap:6, padding:"4px 14px", borderRadius:20, background:user?.role ? `${roleColor[user.role]}25` : "#fff2", border:`1px solid ${user?.role ? roleColor[user.role] : "#fff"}40` }}>
            <span>{user?.role ? roleIcon[user.role] : "?"}</span>
            <span style={{ fontSize:".78rem", fontWeight:700, color:user?.role ? roleColor[user.role] : "#fff" }}>{user?.role ?? "—"}</span>
          </div>
        </div>
      </div>

      {/* Tabs */}
      <div style={{ display:"flex", gap:4, marginBottom:20, background:"#f0f4ff", borderRadius:12, padding:4 }}>
        {([{key:"info",label:"ℹ️ Info Akun"},{key:"password",label:"🔒 Ubah Password"}] as const).map(t => (
          <button key={t.key} onClick={() => { setTab(t.key); setMsg(null); }}
            style={{ flex:1, padding:"10px", borderRadius:10, border:"none", fontWeight:700, fontSize:".85rem", cursor:"pointer", fontFamily:"inherit", background:tab===t.key?"#fff":"transparent", color:tab===t.key?"#08112a":"#6b7fa8", boxShadow:tab===t.key?"0 2px 8px rgba(10,22,40,.1)":"none", transition:"all .18s" }}>
            {t.label}
          </button>
        ))}
      </div>

      {/* Info tab */}
      {tab === "info" && (
        <div style={{ background:"#fff", borderRadius:16, padding:"28px 32px", border:"1px solid #e8edf8", boxShadow:"0 2px 12px rgba(10,22,40,.05)" }}>
          <h3 style={{ fontFamily:"var(--font-sora,sans-serif)", fontWeight:800, color:"#08112a", marginBottom:20 }}>Informasi Akun</h3>
          <div style={{ display:"flex", flexDirection:"column", gap:16 }}>
            {[
              { label:"Nama Lengkap", value:user?.fullName ?? "-" },
              { label:"Email", value:user?.email ?? "-" },
              { label:"Username", value:`@${(user as any)?.username ?? "-"}` },
              { label:"Role", value:user?.role ?? "-" },
            ].map(f => (
              <div key={f.label} style={{ display:"flex", gap:16, padding:"12px 0", borderBottom:"1px solid #f0f4ff" }}>
                <div style={{ width:160, fontSize:".82rem", fontWeight:700, color:"#6b7fa8", flexShrink:0 }}>{f.label}</div>
                <div style={{ fontSize:".88rem", fontWeight:600, color:"#08112a" }}>{f.value}</div>
              </div>
            ))}
          </div>
          <div style={{ marginTop:20, padding:"14px 18px", background:"#fffbeb", borderRadius:10, border:"1px solid #fde68a", fontSize:".8rem", color:"#92400e" }}>
            ⚠️ Untuk mengubah nama atau email, hubungi SUPERADMIN melalui halaman Kelola Pengguna.
          </div>
        </div>
      )}

      {/* Password tab */}
      {tab === "password" && (
        <div style={{ background:"#fff", borderRadius:16, padding:"28px 32px", border:"1px solid #e8edf8", boxShadow:"0 2px 12px rgba(10,22,40,.05)" }}>
          <h3 style={{ fontFamily:"var(--font-sora,sans-serif)", fontWeight:800, color:"#08112a", marginBottom:20 }}>Ubah Password</h3>

          {msg && (
            <div style={{ padding:"12px 16px", borderRadius:10, background:msg.type==="success"?"#dcfce7":"#fee2e2", color:msg.type==="success"?"#166534":"#991b1b", fontSize:".85rem", fontWeight:600, marginBottom:20, display:"flex", alignItems:"center", gap:8 }}>
              {msg.type==="success"?"✅":"❌"} {msg.text}
            </div>
          )}

          {[
            { key:"currentPassword", label:"Password Saat Ini *" },
            { key:"newPassword", label:"Password Baru * (min. 8 karakter)" },
            { key:"confirm", label:"Konfirmasi Password Baru *" },
          ].map(f => (
            <div key={f.key} style={{ marginBottom:16 }}>
              <label style={{ display:"block", fontSize:".82rem", fontWeight:700, color:"#374a7a", marginBottom:6 }}>{f.label}</label>
              <input type="password" value={(pw as Record<string,string>)[f.key]} placeholder="••••••••"
                onChange={e => setPw({...pw, [f.key]: e.target.value})}
                style={{ width:"100%", padding:"10px 14px", borderRadius:10, border:"1.5px solid #e8edf8", fontSize:".88rem", fontFamily:"inherit", outline:"none" }} />
            </div>
          ))}

          <div style={{ marginTop:4, padding:"12px 16px", background:"#f8faff", borderRadius:10, border:"1px solid #e8edf8", fontSize:".78rem", color:"#374a7a", marginBottom:20 }}>
            <strong>Persyaratan password:</strong> Minimal 8 karakter, mengandung huruf kapital, angka, dan karakter spesial.
          </div>

          <Btn onClick={handleChangePassword} loading={saving}>🔒 Simpan Password Baru</Btn>
        </div>
      )}
    </div>
  );
}
