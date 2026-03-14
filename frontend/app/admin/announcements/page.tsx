"use client";
import { useState, useEffect } from "react";
import { announcementApi } from "../../../lib/api";
import { useAdmin } from "../context/AdminContext";
import { PageHeader, Btn, Input, Textarea, Select, Modal, SearchBar, Badge } from "../components/UI";

type AnnPriority = "HIGH" | "NORMAL" | "LOW";
type AnnStatus = "ACTIVE" | "INACTIVE";

interface Ann {
  id: number; title: string; titleEn?: string; content: string;
  category: string; priority: AnnPriority; status: AnnStatus;
  startDate?: string; endDate?: string; createdAt: string;
  author?: { fullName: string };
}

const CATS = ["Akademik","Beasiswa","Kegiatan","PMB","Karier","Umum"];

export default function AnnouncementsPage() {
  const { showToast } = useAdmin();
  const [items, setItems] = useState<Ann[]>([]);
  const [loading, setLoading] = useState(true);
  const [showModal, setShowModal] = useState(false);
  const [editItem, setEditItem] = useState<Ann | null>(null);
  const [saving, setSaving] = useState(false);
  const [deleteId, setDeleteId] = useState<number | null>(null);
  const [search, setSearch] = useState("");
  const [form, setForm] = useState({ title: "", titleEn: "", category: "Akademik", priority: "NORMAL" as AnnPriority, status: "ACTIVE" as AnnStatus, content: "", startDate: "", endDate: "" });

  const load = async () => {
    setLoading(true);
    const params: Record<string, string> = {};
    if (search) params.search = search;
    const res = await announcementApi.list(params);
    if (res.success && (res.data as { items: Ann[] })?.items) setItems((res.data as { items: Ann[] }).items);
    setLoading(false);
  };

  useEffect(() => { load(); }, [search]);

  const openCreate = () => {
    setEditItem(null);
    setForm({ title: "", titleEn: "", category: "Akademik", priority: "NORMAL", status: "ACTIVE", content: "", startDate: "", endDate: "" });
    setShowModal(true);
  };

  const openEdit = (item: Ann) => {
    setEditItem(item);
    setForm({
      title: item.title, titleEn: item.titleEn ?? "",
      category: item.category, priority: item.priority, status: item.status,
      content: item.content, startDate: item.startDate?.slice(0,10) ?? "", endDate: item.endDate?.slice(0,10) ?? "",
    });
    setShowModal(true);
  };

  const handleSave = async () => {
    if (!form.title || !form.content) { showToast("Judul dan isi wajib diisi", "error"); return; }
    setSaving(true);
    const fd = new FormData();
    Object.entries(form).forEach(([k, v]) => fd.append(k, v));
    const res = editItem ? await announcementApi.update(editItem.id, form) : await announcementApi.create(fd);
    if (res.success) { showToast("Pengumuman berhasil disimpan", "success"); setShowModal(false); load(); }
    else showToast(res.message ?? "Gagal", "error");
    setSaving(false);
  };

  const handleDelete = async () => {
    if (!deleteId) return;
    const res = await announcementApi.delete(deleteId);
    if (res.success) { showToast("Pengumuman dihapus", "success"); load(); }
    setDeleteId(null);
  };

  const handleToggle = async (id: number) => {
    const res = await announcementApi.toggleStatus(id);
    if (res.success) { showToast("Status diperbarui", "success"); load(); }
  };

  const priColor = (p: AnnPriority) => p === "HIGH" ? "red" : p === "NORMAL" ? "blue" : "gray";

  return (
    <div>
      <PageHeader title="📣 Pengumuman" subtitle={`${items.length} pengumuman`} action={<Btn onClick={openCreate}>+ Pengumuman Baru</Btn>} />

      <div style={{ display: "flex", gap: 12, marginBottom: 20 }}>
        <SearchBar value={search} onChange={v => setSearch(v)} placeholder="Cari pengumuman..." />
      </div>

      <div style={{ background: "#fff", borderRadius: 16, border: "1px solid #e8edf8", overflow: "hidden", boxShadow: "0 2px 12px rgba(10,22,40,0.05)" }}>
        {loading ? <div style={{ padding: 60, textAlign: "center", color: "#6b7fa8" }}>⏳ Memuat...</div> :
          items.length === 0 ? <div style={{ padding: 60, textAlign: "center", color: "#6b7fa8" }}>📭 Belum ada pengumuman</div> : (
          <table style={{ width: "100%", borderCollapse: "collapse", fontSize: "0.83rem" }}>
            <thead><tr style={{ background: "#f8faff", borderBottom: "2px solid #e8edf8" }}>
              {["Judul","Kategori","Prioritas","Status","Berlaku","Aksi"].map(h =>
                <th key={h} style={{ padding: "12px 16px", textAlign: "left", fontSize: "0.7rem", fontWeight: 700, color: "#374a7a", textTransform: "uppercase" }}>{h}</th>)}
            </tr></thead>
            <tbody>
              {items.map((item, i) => (
                <tr key={item.id} style={{ borderBottom: i < items.length-1 ? "1px solid #f0f4ff" : "none" }}>
                  <td style={{ padding: "12px 16px", maxWidth: 280 }}>
                    <div style={{ fontWeight: 600, color: "#0b1a38" }}>{item.title}</div>
                    <div style={{ fontSize: "0.72rem", color: "#6b7fa8", marginTop: 2 }}>{item.author?.fullName}</div>
                  </td>
                  <td style={{ padding: "12px 16px" }}><Badge color="blue">{item.category}</Badge></td>
                  <td style={{ padding: "12px 16px" }}><Badge color={priColor(item.priority)}>{item.priority}</Badge></td>
                  <td style={{ padding: "12px 16px" }}>
                    <button onClick={() => handleToggle(item.id)} style={{ background: "none", border: "none", cursor: "pointer" }}>
                      <Badge color={item.status === "ACTIVE" ? "green" : "gray"}>{item.status}</Badge>
                    </button>
                  </td>
                  <td style={{ padding: "12px 16px", fontSize: "0.75rem", color: "#6b7fa8" }}>
                    {item.endDate ? new Date(item.endDate).toLocaleDateString("id-ID") : "—"}
                  </td>
                  <td style={{ padding: "12px 16px" }}>
                    <div style={{ display: "flex", gap: 6 }}>
                      <button onClick={() => openEdit(item)} style={{ padding: "5px 12px", borderRadius: 7, border: "1px solid #dde4f0", background: "#fff", cursor: "pointer", fontSize: "0.75rem", color: "#374a7a" }}>✏️ Edit</button>
                      <button onClick={() => setDeleteId(item.id)} style={{ padding: "5px 12px", borderRadius: 7, border: "1px solid #fca5a5", background: "#fff", cursor: "pointer", fontSize: "0.75rem", color: "#dc2626" }}>🗑 Hapus</button>
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        )}
      </div>

      <Modal open={showModal} onClose={() => setShowModal(false)} title={editItem ? "Edit Pengumuman" : "Pengumuman Baru"} width={680}>
        <div style={{ display: "flex", flexDirection: "column", gap: 14 }}>
          <Input label="Judul *" value={form.title} onChange={v => setForm(f => ({...f, title: v}))} />
          <Input label="Judul (EN)" value={form.titleEn} onChange={v => setForm(f => ({...f, titleEn: v}))} />
          <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr 1fr", gap: 12 }}>
            <Select label="Kategori" value={form.category} onChange={v => setForm(f => ({...f, category: v}))} options={CATS.map(c => ({value:c,label:c}))} />
            <Select label="Prioritas" value={form.priority} onChange={v => setForm(f => ({...f, priority: v as AnnPriority}))} options={[{value:"HIGH",label:"Tinggi"},{value:"NORMAL",label:"Normal"},{value:"LOW",label:"Rendah"}]} />
            <Select label="Status" value={form.status} onChange={v => setForm(f => ({...f, status: v as AnnStatus}))} options={[{value:"ACTIVE",label:"Aktif"},{value:"INACTIVE",label:"Tidak Aktif"}]} />
          </div>
          <Textarea label="Isi Pengumuman *" value={form.content} onChange={v => setForm(f => ({...f, content: v}))} rows={5} />
          <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 12 }}>
            <Input label="Tanggal Mulai" type="date" value={form.startDate} onChange={v => setForm(f => ({...f, startDate: v}))} />
            <Input label="Tanggal Berakhir" type="date" value={form.endDate} onChange={v => setForm(f => ({...f, endDate: v}))} />
          </div>
          <div style={{ display: "flex", gap: 12, justifyContent: "flex-end", paddingTop: 8, borderTop: "1px solid #f0f4ff" }}>
            <Btn variant="secondary" onClick={() => setShowModal(false)}>Batal</Btn>
            <Btn onClick={handleSave} loading={saving}>Simpan</Btn>
          </div>
        </div>
      </Modal>

      <Modal open={!!deleteId} onClose={() => setDeleteId(null)} title="Hapus Pengumuman?" width={380}>
        <p style={{ color: "#374a7a", marginBottom: 20 }}>Pengumuman akan dihapus permanen.</p>
        <div style={{ display: "flex", gap: 12, justifyContent: "flex-end" }}>
          <Btn variant="secondary" onClick={() => setDeleteId(null)}>Batal</Btn>
          <Btn variant="danger" onClick={handleDelete}>Hapus</Btn>
        </div>
      </Modal>
    </div>
  );
}
