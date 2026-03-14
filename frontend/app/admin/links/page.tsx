"use client";
import { useState, useEffect } from "react";
import { linkApi, type LinkItem } from "../../../lib/api";
import { useAdmin } from "../context/AdminContext";
import { PageHeader, Btn, Input, Textarea, Select, Modal, Badge } from "../components/UI";

const CATS = ["Pemerintah","Akademik","Akreditasi","PMB","Mitra","Lainnya"];

export default function LinksPage() {
  const { showToast } = useAdmin();
  const [items, setItems] = useState<LinkItem[]>([]);
  const [loading, setLoading] = useState(true);
  const [showModal, setShowModal] = useState(false);
  const [editItem, setEditItem] = useState<LinkItem | null>(null);
  const [saving, setSaving] = useState(false);
  const [deleteId, setDeleteId] = useState<number | null>(null);
  const [form, setForm] = useState({ title: "", url: "", description: "", icon: "", category: "Lainnya", isActive: true, sortOrder: 0 });

  const load = async () => {
    setLoading(true);
    const res = await linkApi.list();
    if (res.success && (res.data as { items: LinkItem[] })?.items) setItems((res.data as { items: LinkItem[] }).items);
    setLoading(false);
  };
  useEffect(() => { load(); }, []);

  const openCreate = () => {
    setEditItem(null);
    setForm({ title: "", url: "", description: "", icon: "", category: "Lainnya", isActive: true, sortOrder: 0 });
    setShowModal(true);
  };
  const openEdit = (item: LinkItem) => {
    setEditItem(item);
    setForm({ title: item.title, url: item.url, description: item.description ?? "", icon: item.icon ?? "", category: item.category, isActive: item.isActive, sortOrder: item.sortOrder });
    setShowModal(true);
  };

  const handleSave = async () => {
    if (!form.title || !form.url) { showToast("Judul dan URL wajib diisi", "error"); return; }
    setSaving(true);
    const res = editItem ? await linkApi.update(editItem.id, form) : await linkApi.create(form);
    if (res.success) { showToast("Hyperlink disimpan", "success"); setShowModal(false); load(); }
    else showToast(res.message ?? "Gagal", "error");
    setSaving(false);
  };
  const handleDelete = async () => {
    if (!deleteId) return;
    await linkApi.delete(deleteId); showToast("Link dihapus", "success"); load(); setDeleteId(null);
  };

  return (
    <div>
      <PageHeader title="🔗 Hyperlink Eksternal" subtitle={`${items.length} link`} action={<Btn onClick={openCreate}>+ Tambah Link</Btn>} />
      {loading ? <div style={{ textAlign: "center", padding: 60, color: "#6b7fa8" }}>⏳ Memuat...</div> : (
        <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fill, minmax(280px, 1fr))", gap: 16 }}>
          {items.map(item => (
            <div key={item.id} style={{ background: "#fff", borderRadius: 16, border: "1px solid #e8edf8", padding: 20, boxShadow: "0 2px 8px rgba(10,22,40,0.04)" }}>
              <div style={{ display: "flex", justifyContent: "space-between", alignItems: "flex-start", marginBottom: 10 }}>
                <div style={{ display: "flex", gap: 10 }}>
                  <span style={{ fontSize: "1.6rem" }}>{item.icon || "🔗"}</span>
                  <div>
                    <div style={{ fontWeight: 700, color: "#0b1a38", fontSize: "0.88rem" }}>{item.title}</div>
                    <Badge color={item.isActive ? "green" : "gray"}>{item.isActive ? "Aktif" : "Nonaktif"}</Badge>
                  </div>
                </div>
                <Badge color="blue">{item.category}</Badge>
              </div>
              <div style={{ fontSize: "0.73rem", color: "#6b7fa8", marginBottom: 4, overflow: "hidden", textOverflow: "ellipsis", whiteSpace: "nowrap" }}>{item.url}</div>
              {item.description && <p style={{ fontSize: "0.76rem", color: "#374a7a", marginBottom: 10, lineHeight: 1.4 }}>{item.description.slice(0,80)}{item.description.length > 80 ? "..." : ""}</p>}
              <div style={{ fontSize: "0.7rem", color: "#6b7fa8", marginBottom: 12 }}>👆 {item.clickCount} klik</div>
              <div style={{ display: "flex", gap: 8 }}>
                <button onClick={() => openEdit(item)} style={{ flex: 1, padding: "6px", borderRadius: 8, border: "1px solid #dde4f0", background: "#fff", cursor: "pointer", fontSize: "0.75rem", color: "#374a7a", fontWeight: 600 }}>✏️ Edit</button>
                <button onClick={() => setDeleteId(item.id)} style={{ padding: "6px 10px", borderRadius: 8, border: "1px solid #fca5a5", background: "#fff", cursor: "pointer", fontSize: "0.75rem", color: "#dc2626", fontWeight: 600 }}>🗑</button>
              </div>
            </div>
          ))}
        </div>
      )}

      <Modal open={showModal} onClose={() => setShowModal(false)} title={editItem ? "Edit Hyperlink" : "Tambah Hyperlink"} width={560}>
        <div style={{ display: "flex", flexDirection: "column", gap: 14 }}>
          <div style={{ display: "grid", gridTemplateColumns: "3fr 1fr", gap: 12 }}>
            <Input label="Judul *" value={form.title} onChange={v => setForm(f => ({...f, title: v}))} />
            <Input label="Icon (emoji)" value={form.icon} onChange={v => setForm(f => ({...f, icon: v}))} placeholder="🔗" />
          </div>
          <Input label="URL *" value={form.url} onChange={v => setForm(f => ({...f, url: v}))} placeholder="https://" />
          <Textarea label="Deskripsi" value={form.description} onChange={v => setForm(f => ({...f, description: v}))} rows={2} />
          <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 12 }}>
            <Select label="Kategori" value={form.category} onChange={v => setForm(f => ({...f, category: v}))} options={CATS.map(c => ({value:c,label:c}))} />
            <Input label="Urutan" type="number" value={String(form.sortOrder)} onChange={v => setForm(f => ({...f, sortOrder: parseInt(v)||0}))} />
          </div>
          <label style={{ display: "flex", alignItems: "center", gap: 10, cursor: "pointer" }}>
            <input type="checkbox" checked={form.isActive} onChange={e => setForm(f => ({...f, isActive: e.target.checked}))} style={{ width: 16, height: 16 }} />
            <span style={{ fontSize: "0.82rem", color: "#374a7a", fontWeight: 600 }}>Aktif (ditampilkan di website)</span>
          </label>
          <div style={{ display: "flex", gap: 12, justifyContent: "flex-end", paddingTop: 8, borderTop: "1px solid #f0f4ff" }}>
            <Btn variant="secondary" onClick={() => setShowModal(false)}>Batal</Btn>
            <Btn onClick={handleSave} loading={saving}>Simpan</Btn>
          </div>
        </div>
      </Modal>

      <Modal open={!!deleteId} onClose={() => setDeleteId(null)} title="Hapus Link?" width={360}>
        <p style={{ color: "#374a7a", marginBottom: 20 }}>Yakin ingin menghapus link ini?</p>
        <div style={{ display: "flex", gap: 12, justifyContent: "flex-end" }}>
          <Btn variant="secondary" onClick={() => setDeleteId(null)}>Batal</Btn>
          <Btn variant="danger" onClick={handleDelete}>Hapus</Btn>
        </div>
      </Modal>
    </div>
  );
}
