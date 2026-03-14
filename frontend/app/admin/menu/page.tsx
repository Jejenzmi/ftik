"use client";
import { useState, useEffect } from "react";
import { menuApi, type MenuItem } from "../../../lib/api";
import { useAdmin } from "../context/AdminContext";
import { PageHeader, Btn, Input, Select, Modal, Badge } from "../components/UI";

export default function MenuPage() {
  const { showToast } = useAdmin();
  const [items, setItems] = useState<MenuItem[]>([]);
  const [loading, setLoading] = useState(true);
  const [showModal, setShowModal] = useState(false);
  const [editItem, setEditItem] = useState<MenuItem | null>(null);
  const [saving, setSaving] = useState(false);
  const [deleteId, setDeleteId] = useState<number | null>(null);
  const [form, setForm] = useState({ label: "", labelEn: "", href: "", icon: "", parentId: "", sortOrder: "0", target: "_self", isVisible: true });

  const load = async () => {
    setLoading(true);
    const res = await menuApi.list();
    if (res.success && res.data) setItems(res.data as MenuItem[]);
    setLoading(false);
  };
  useEffect(() => { load(); }, []);

  const roots = items.filter(i => !i.parentId);
  const children = (parentId: number) => items.filter(i => i.parentId === parentId);

  const openCreate = (parentId?: number) => {
    setEditItem(null);
    setForm({ label: "", labelEn: "", href: "", icon: "", parentId: parentId ? String(parentId) : "", sortOrder: "0", target: "_self", isVisible: true });
    setShowModal(true);
  };
  const openEdit = (item: MenuItem) => {
    setEditItem(item);
    setForm({ label: item.label, labelEn: item.labelEn ?? "", href: item.href, icon: item.icon ?? "", parentId: item.parentId ? String(item.parentId) : "", sortOrder: String(item.sortOrder), target: item.target, isVisible: item.isVisible });
    setShowModal(true);
  };

  const handleSave = async () => {
    if (!form.label || !form.href) { showToast("Label dan URL wajib diisi", "error"); return; }
    setSaving(true);
    const data = { ...form, parentId: form.parentId ? parseInt(form.parentId) : undefined, sortOrder: parseInt(form.sortOrder) || 0 };
    const res = editItem ? await menuApi.update(editItem.id, data) : await menuApi.create(data);
    if (res.success) { showToast("Menu disimpan", "success"); setShowModal(false); load(); }
    else showToast(res.message ?? "Gagal", "error");
    setSaving(false);
  };
  const handleDelete = async () => {
    if (!deleteId) return;
    await menuApi.delete(deleteId); showToast("Menu dihapus", "success"); load(); setDeleteId(null);
  };
  const handleToggle = async (id: number) => {
    await menuApi.toggle(id); showToast("Visibilitas diperbarui", "success"); load();
  };

  const parentOptions = [{ value: "", label: "— (Menu utama)" }, ...roots.map(r => ({ value: String(r.id), label: r.label }))];

  return (
    <div>
      <PageHeader title="☰ Kelola Menu" subtitle={`${items.length} item menu`} action={<Btn onClick={() => openCreate()}>+ Menu Baru</Btn>} />

      {loading ? <div style={{ textAlign: "center", padding: 60, color: "#6b7fa8" }}>⏳ Memuat...</div> : (
        <div style={{ background: "#fff", borderRadius: 16, border: "1px solid #e8edf8", overflow: "hidden" }}>
          {roots.length === 0 ? <div style={{ padding: 60, textAlign: "center", color: "#6b7fa8" }}>Belum ada menu</div> : (
            <div style={{ padding: 8 }}>
              {roots.map(parent => (
                <div key={parent.id} style={{ marginBottom: 4 }}>
                  <div style={{ display: "flex", alignItems: "center", gap: 12, padding: "12px 16px", borderRadius: 11, background: "#f8faff", border: "1px solid #e8edf8", marginBottom: 2 }}>
                    <span style={{ fontSize: "1.1rem" }}>{parent.icon ?? "📄"}</span>
                    <div style={{ flex: 1 }}>
                      <div style={{ fontWeight: 700, color: "#0b1a38", fontSize: "0.88rem" }}>{parent.label}</div>
                      <div style={{ fontSize: "0.72rem", color: "#6b7fa8" }}>{parent.href}</div>
                    </div>
                    <Badge color={parent.isVisible ? "green" : "gray"}>{parent.isVisible ? "Tampil" : "Hidden"}</Badge>
                    <div style={{ display: "flex", gap: 6 }}>
                      <button onClick={() => openCreate(parent.id)} style={{ padding: "4px 10px", borderRadius: 7, border: "1px solid #bfdbfe", background: "#eff6ff", cursor: "pointer", fontSize: "0.72rem", color: "#2563eb", fontWeight: 600 }}>+ Sub</button>
                      <button onClick={() => handleToggle(parent.id)} style={{ padding: "4px 10px", borderRadius: 7, border: "1px solid #dde4f0", background: "#fff", cursor: "pointer", fontSize: "0.72rem", color: "#374a7a", fontWeight: 600 }}>👁</button>
                      <button onClick={() => openEdit(parent)} style={{ padding: "4px 10px", borderRadius: 7, border: "1px solid #dde4f0", background: "#fff", cursor: "pointer", fontSize: "0.72rem", color: "#374a7a", fontWeight: 600 }}>✏️</button>
                      <button onClick={() => setDeleteId(parent.id)} style={{ padding: "4px 10px", borderRadius: 7, border: "1px solid #fca5a5", background: "#fff", cursor: "pointer", fontSize: "0.72rem", color: "#dc2626", fontWeight: 600 }}>🗑</button>
                    </div>
                  </div>
                  {children(parent.id).map(child => (
                    <div key={child.id} style={{ display: "flex", alignItems: "center", gap: 12, padding: "10px 16px", marginLeft: 32, marginBottom: 2, borderRadius: 9, border: "1px solid #f0f4ff", background: "#fff" }}>
                      <span style={{ fontSize: "0.8rem", color: "#6b7fa8" }}>└─</span>
                      <span style={{ fontSize: "1rem" }}>{child.icon ?? "▸"}</span>
                      <div style={{ flex: 1 }}>
                        <div style={{ fontWeight: 600, color: "#163360", fontSize: "0.83rem" }}>{child.label}</div>
                        <div style={{ fontSize: "0.7rem", color: "#6b7fa8" }}>{child.href}</div>
                      </div>
                      <Badge color={child.isVisible ? "green" : "gray"}>{child.isVisible ? "Tampil" : "Hidden"}</Badge>
                      <div style={{ display: "flex", gap: 5 }}>
                        <button onClick={() => handleToggle(child.id)} style={{ padding: "3px 8px", borderRadius: 6, border: "1px solid #dde4f0", background: "#fff", cursor: "pointer", fontSize: "0.7rem", color: "#374a7a" }}>👁</button>
                        <button onClick={() => openEdit(child)} style={{ padding: "3px 8px", borderRadius: 6, border: "1px solid #dde4f0", background: "#fff", cursor: "pointer", fontSize: "0.7rem", color: "#374a7a" }}>✏️</button>
                        <button onClick={() => setDeleteId(child.id)} style={{ padding: "3px 8px", borderRadius: 6, border: "1px solid #fca5a5", background: "#fff", cursor: "pointer", fontSize: "0.7rem", color: "#dc2626" }}>🗑</button>
                      </div>
                    </div>
                  ))}
                </div>
              ))}
            </div>
          )}
        </div>
      )}

      <Modal open={showModal} onClose={() => setShowModal(false)} title={editItem ? "Edit Menu" : "Menu Baru"} width={520}>
        <div style={{ display: "flex", flexDirection: "column", gap: 14 }}>
          <div style={{ display: "grid", gridTemplateColumns: "3fr 1fr", gap: 12 }}>
            <Input label="Label (ID) *" value={form.label} onChange={v => setForm(f => ({...f, label: v}))} />
            <Input label="Icon (emoji)" value={form.icon} onChange={v => setForm(f => ({...f, icon: v}))} placeholder="📄" />
          </div>
          <Input label="Label (EN)" value={form.labelEn} onChange={v => setForm(f => ({...f, labelEn: v}))} />
          <Input label="URL *" value={form.href} onChange={v => setForm(f => ({...f, href: v}))} placeholder="/halaman atau https://" />
          <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr 1fr", gap: 12 }}>
            <Select label="Parent Menu" value={form.parentId} onChange={v => setForm(f => ({...f, parentId: v}))} options={parentOptions} />
            <Select label="Target" value={form.target} onChange={v => setForm(f => ({...f, target: v}))} options={[{value:"_self",label:"_self"},{value:"_blank",label:"_blank"}]} />
            <Input label="Urutan" type="number" value={form.sortOrder} onChange={v => setForm(f => ({...f, sortOrder: v}))} />
          </div>
          <label style={{ display: "flex", alignItems: "center", gap: 10, cursor: "pointer" }}>
            <input type="checkbox" checked={form.isVisible} onChange={e => setForm(f => ({...f, isVisible: e.target.checked}))} style={{ width: 16, height: 16 }} />
            <span style={{ fontSize: "0.82rem", color: "#374a7a", fontWeight: 600 }}>Tampilkan di website</span>
          </label>
          <div style={{ display: "flex", gap: 12, justifyContent: "flex-end", paddingTop: 8, borderTop: "1px solid #f0f4ff" }}>
            <Btn variant="secondary" onClick={() => setShowModal(false)}>Batal</Btn>
            <Btn onClick={handleSave} loading={saving}>Simpan</Btn>
          </div>
        </div>
      </Modal>

      <Modal open={!!deleteId} onClose={() => setDeleteId(null)} title="Hapus Menu?" width={360}>
        <p style={{ color: "#374a7a", marginBottom: 20 }}>Menu dan semua sub-menu akan dihapus.</p>
        <div style={{ display: "flex", gap: 12, justifyContent: "flex-end" }}>
          <Btn variant="secondary" onClick={() => setDeleteId(null)}>Batal</Btn>
          <Btn variant="danger" onClick={handleDelete}>Hapus</Btn>
        </div>
      </Modal>
    </div>
  );
}
