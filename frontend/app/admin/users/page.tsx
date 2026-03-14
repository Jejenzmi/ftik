"use client";
import { useState, useEffect } from "react";
import { userApi } from "../../../lib/api";
import { PageHeader, Btn, Badge } from "../components/UI";
import { useAuth } from "../context/AuthContext";

interface User { id:number; username:string; fullName:string; email:string; role:string; isActive:boolean; createdAt:string; avatar?:string; }

const ROLES = ["SUPERADMIN","ADMIN","EDITOR"];
const ROLE_COLOR: Record<string,string> = { SUPERADMIN:"red", ADMIN:"blue", EDITOR:"green" };

export default function AdminUsersPage() {
  const { user: currentUser } = useAuth();
  const [users, setUsers] = useState<User[]>([]);
  const [loading, setLoading] = useState(true);
  const [showModal, setShowModal] = useState(false);
  const [editUser, setEditUser] = useState<User|null>(null);
  const [saving, setSaving] = useState(false);
  const [form, setForm] = useState({ username:"", fullName:"", email:"", password:"", role:"ADMIN", isActive:true });

  const isSuperAdmin = currentUser?.role === "SUPERADMIN";
  const currentUserId = (currentUser as unknown as { id?: number })?.id;

  const load = () => {
    setLoading(true);
    userApi.list().then(res => {
      if (res.success) setUsers(res.data as User[]);
      setLoading(false);
    });
  };
  useEffect(() => { load(); }, []);

  const openNew = () => { setEditUser(null); setForm({ username:"", fullName:"", email:"", password:"", role:"ADMIN", isActive:true }); setShowModal(true); };
  const openEdit = (u: User) => { setEditUser(u); setForm({ username:u.username, fullName:u.fullName, email:u.email, password:"", role:u.role, isActive:u.isActive }); setShowModal(true); };

  const handleSave = async () => {
    if (!form.username||!form.fullName||!form.email) return alert("Isi semua field wajib");
    if (!editUser && !form.password) return alert("Password wajib untuk user baru");
    setSaving(true);
    try {
      const payload = { ...form };
      if (editUser && !payload.password) delete (payload as Partial<typeof payload>).password;
      const res = editUser ? await userApi.update(editUser.id, payload as unknown as Record<string, string>) : await userApi.create(payload as unknown as Record<string, string>);
      if (res.success) { setShowModal(false); load(); }
      else alert(res.message || "Gagal menyimpan");
    } catch { alert("Terjadi kesalahan"); }
    finally { setSaving(false); }
  };

  const handleDelete = async (u: User) => {
    if (u.id === currentUserId) return alert("Tidak bisa menghapus akun sendiri");
    if (!confirm(`Hapus pengguna "${u.fullName}"?`)) return;
    const res = await userApi.delete(u.id);
    if (res.success) load();
    else alert("Gagal menghapus");
  };

  if (!isSuperAdmin) return (
    <div style={{ textAlign:"center", padding:80, color:"#6b7fa8" }}>
      <div style={{ fontSize:"3rem", marginBottom:12 }}>🔒</div>
      <h3 style={{ fontFamily:"var(--font-sora,sans-serif)", fontWeight:800, color:"#08112a", marginBottom:8 }}>Akses Dibatasi</h3>
      <p>Halaman ini hanya dapat diakses oleh SUPERADMIN.</p>
    </div>
  );

  return (
    <div>
      <PageHeader title="👥 Kelola Pengguna" sub={`${users.length} pengguna terdaftar`}
        action={<Btn icon="+" onClick={openNew}>Tambah Pengguna</Btn>} />

      {/* Summary cards */}
      <div style={{ display:"grid", gridTemplateColumns:"repeat(3,1fr)", gap:16, marginBottom:24 }}>
        {ROLES.map(role => (
          <div key={role} style={{ background:"#fff", borderRadius:14, padding:"18px 22px", border:"1px solid #e8edf8", display:"flex", alignItems:"center", gap:14 }}>
            <div style={{ width:40, height:40, borderRadius:10, background:role==="SUPERADMIN"?"#fee2e2":role==="ADMIN"?"#eff6ff":"#f0fdf4", display:"flex", alignItems:"center", justifyContent:"center", fontSize:"1.2rem" }}>
              {role==="SUPERADMIN"?"👑":role==="ADMIN"?"🛡️":"✏️"}
            </div>
            <div>
              <div style={{ fontFamily:"var(--font-sora,sans-serif)", fontWeight:800, fontSize:"1.4rem", color:"#08112a" }}>{users.filter(u=>u.role===role).length}</div>
              <div style={{ fontSize:".72rem", color:"#6b7fa8", fontWeight:600 }}>{role}</div>
            </div>
          </div>
        ))}
      </div>

      <div style={{ background:"#fff", borderRadius:16, border:"1px solid #e8edf8", overflow:"hidden", boxShadow:"0 2px 12px rgba(10,22,40,.05)" }}>
        <table style={{ width:"100%", borderCollapse:"collapse", fontSize:".83rem" }}>
          <thead>
            <tr style={{ background:"var(--navy)", color:"rgba(255,255,255,.8)" }}>
              {["Pengguna","Role","Email","Status","Bergabung","Aksi"].map(h => (
                <th key={h} style={{ padding:"11px 16px", textAlign:"left", fontSize:".72rem", fontWeight:700, textTransform:"uppercase", letterSpacing:.5, whiteSpace:"nowrap" }}>{h}</th>
              ))}
            </tr>
          </thead>
          <tbody>
            {loading ? (
              <tr><td colSpan={6} style={{ textAlign:"center", padding:40, color:"#6b7fa8" }}>⏳ Memuat...</td></tr>
            ) : users.map(u => (
              <tr key={u.id} style={{ borderBottom:"1px solid #f0f4ff" }} onMouseEnter={e => (e.currentTarget as HTMLElement).style.background="#f8faff"} onMouseLeave={e => (e.currentTarget as HTMLElement).style.background=""}>
                <td style={{ padding:"12px 16px" }}>
                  <div style={{ display:"flex", alignItems:"center", gap:10 }}>
                    <div style={{ width:36, height:36, borderRadius:10, background:u.role==="SUPERADMIN"?"linear-gradient(135deg,#ef4444,#dc2626)":u.role==="ADMIN"?"linear-gradient(135deg,#2563eb,#1b4590)":"linear-gradient(135deg,#10b981,#059669)", display:"flex", alignItems:"center", justifyContent:"center", color:"#fff", fontWeight:800, fontSize:".85rem", flexShrink:0 }}>
                      {u.fullName.charAt(0)}
                    </div>
                    <div>
                      <div style={{ fontWeight:700, color:"#08112a" }}>{u.fullName}</div>
                      <div style={{ fontSize:".72rem", color:"#6b7fa8" }}>@{u.username}</div>
                    </div>
                  </div>
                </td>
                <td style={{ padding:"12px 16px" }}>
                  <Badge color={ROLE_COLOR[u.role] as "red"|"blue"|"green"}>{u.role==="SUPERADMIN"?"👑 "+u.role:u.role==="ADMIN"?"🛡️ "+u.role:"✏️ "+u.role}</Badge>
                </td>
                <td style={{ padding:"12px 16px", color:"#374a7a" }}>{u.email}</td>
                <td style={{ padding:"12px 16px" }}>
                  <Badge color={u.isActive?"green":"gray"}>{u.isActive?"✅ Aktif":"⛔ Nonaktif"}</Badge>
                </td>
                <td style={{ padding:"12px 16px", color:"#6b7fa8", fontSize:".78rem", whiteSpace:"nowrap" }}>{new Date(u.createdAt).toLocaleDateString("id-ID")}</td>
                <td style={{ padding:"12px 16px" }}>
                  <div style={{ display:"flex", gap:6 }}>
                    <Btn size="sm" variant="secondary" onClick={() => openEdit(u)}>✏️ Edit</Btn>
                    {u.id !== currentUserId && (
                      <Btn size="sm" variant="danger" onClick={() => handleDelete(u)}>🗑️</Btn>
                    )}
                  </div>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      {/* Modal */}
      {showModal && (
        <div style={{ position:"fixed", inset:0, background:"rgba(0,0,0,.5)", zIndex:9999, display:"flex", alignItems:"center", justifyContent:"center", padding:24 }}>
          <div style={{ background:"#fff", borderRadius:20, padding:"36px 40px", maxWidth:520, width:"100%", boxShadow:"0 20px 60px rgba(0,0,0,.3)", maxHeight:"90vh", overflowY:"auto" }}>
            <div style={{ display:"flex", justifyContent:"space-between", alignItems:"center", marginBottom:24 }}>
              <h3 style={{ fontFamily:"var(--font-sora,sans-serif)", fontWeight:800, color:"#08112a", fontSize:"1.1rem" }}>{editUser ? "✏️ Edit Pengguna" : "➕ Tambah Pengguna"}</h3>
              <button onClick={() => setShowModal(false)} style={{ width:32, height:32, borderRadius:8, border:"1px solid #e8edf8", background:"#f8faff", cursor:"pointer" }}>✕</button>
            </div>
            {[
              { key:"fullName", label:"Nama Lengkap *", type:"text", placeholder:"Nama lengkap" },
              { key:"username", label:"Username *", type:"text", placeholder:"username (tanpa spasi)" },
              { key:"email", label:"Email *", type:"email", placeholder:"email@contoh.com" },
              { key:"password", label: editUser ? "Password Baru (kosongkan jika tidak diubah)" : "Password *", type:"password", placeholder:"Min. 8 karakter" },
            ].map(f => (
              <div key={f.key} style={{ marginBottom:16 }}>
                <label style={{ display:"block", fontSize:".82rem", fontWeight:700, color:"#374a7a", marginBottom:6 }}>{f.label}</label>
                <input type={f.type} value={(form as Record<string,unknown>)[f.key] as string} placeholder={f.placeholder}
                  onChange={e => setForm({...form, [f.key]: e.target.value})}
                  style={{ width:"100%", padding:"10px 14px", borderRadius:10, border:"1.5px solid #e8edf8", fontSize:".88rem", fontFamily:"inherit", outline:"none" }} />
              </div>
            ))}
            <div style={{ marginBottom:16 }}>
              <label style={{ display:"block", fontSize:".82rem", fontWeight:700, color:"#374a7a", marginBottom:6 }}>Role *</label>
              <select value={form.role} onChange={e => setForm({...form, role:e.target.value})}
                style={{ width:"100%", padding:"10px 14px", borderRadius:10, border:"1.5px solid #e8edf8", fontSize:".88rem", fontFamily:"inherit", outline:"none", background:"#fff" }}>
                {ROLES.map(r => <option key={r}>{r}</option>)}
              </select>
            </div>
            <div style={{ marginBottom:24, display:"flex", alignItems:"center", gap:10 }}>
              <input type="checkbox" id="isActive" checked={form.isActive} onChange={e => setForm({...form, isActive:e.target.checked})} />
              <label htmlFor="isActive" style={{ fontSize:".85rem", fontWeight:600, color:"#374a7a", cursor:"pointer" }}>Akun Aktif</label>
            </div>
            <div style={{ display:"flex", gap:10, justifyContent:"flex-end" }}>
              <Btn variant="ghost" onClick={() => setShowModal(false)}>Batal</Btn>
              <Btn onClick={handleSave} loading={saving}>{editUser ? "Simpan Perubahan" : "Buat Pengguna"}</Btn>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
