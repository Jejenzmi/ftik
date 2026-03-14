"use client";
import { useState, useEffect, useRef } from "react";
import { newsApi, type NewsItem, type NewsStatus } from "../../../lib/api";
import { useAdmin } from "../context/AdminContext";
import { PageHeader, Btn, Input, Textarea, Select, Modal, SearchBar, Badge } from "../components/UI";

const CATS = ["Unggulan","Prestasi","Akademik","Seminar","Kerjasama","Kegiatan","Pengumuman","Lainnya"];
const STATUSES: { value: NewsStatus; label: string }[] = [
  { value: "DRAFT", label: "Draft" },
  { value: "PUBLISH", label: "Publish" },
  { value: "ARCHIVED", label: "Arsip" },
];

export default function NewsAdminPage() {
  const { showToast } = useAdmin();
  const [items, setItems] = useState<NewsItem[]>([]);
  const [total, setTotal] = useState(0);
  const [loading, setLoading] = useState(true);
  const [page, setPage] = useState(1);
  const [search, setSearch] = useState("");
  const [filterStatus, setFilterStatus] = useState("");
  const [filterCat, setFilterCat] = useState("");
  const [showModal, setShowModal] = useState(false);
  const [editItem, setEditItem] = useState<NewsItem | null>(null);
  const [saving, setSaving] = useState(false);
  const [deleteId, setDeleteId] = useState<number | null>(null);
  const thumbRef = useRef<HTMLInputElement>(null);
  const [form, setForm] = useState({ title: "", titleEn: "", category: "Akademik", status: "DRAFT" as NewsStatus, featured: false, excerpt: "", content: "", tags: "" });

  const load = async () => {
    setLoading(true);
    const params: Record<string, string> = { page: String(page), limit: "10" };
    if (search) params.search = search;
    if (filterStatus) params.status = filterStatus;
    if (filterCat) params.category = filterCat;
    const res = await newsApi.list(params);
    if (res.success && res.data) {
      setItems(res.data.items);
      setTotal(res.data.pagination.total);
    }
    setLoading(false);
  };

  useEffect(() => { load(); }, [page, search, filterStatus, filterCat]);

  const openCreate = () => {
    setEditItem(null);
    setForm({ title: "", titleEn: "", category: "Akademik", status: "DRAFT", featured: false, excerpt: "", content: "", tags: "" });
    setShowModal(true);
  };

  const openEdit = (item: NewsItem) => {
    setEditItem(item);
    setForm({ title: item.title, titleEn: item.titleEn ?? "", category: item.category, status: item.status, featured: item.featured, excerpt: item.excerpt ?? "", content: "", tags: "" });
    setShowModal(true);
  };

  const handleSave = async () => {
    if (!form.title || !form.content || !form.category) { showToast("Judul, konten, dan kategori wajib diisi", "error"); return; }
    setSaving(true);
    const fd = new FormData();
    Object.entries(form).forEach(([k, v]) => fd.append(k, String(v)));
    if (thumbRef.current?.files?.[0]) fd.append("thumbnail", thumbRef.current.files[0]);

    const res = editItem ? await newsApi.update(editItem.id, fd) : await newsApi.create(fd);
    if (res.success) {
      showToast(editItem ? "Berita berhasil diperbarui" : "Berita berhasil dibuat", "success");
      setShowModal(false);
      load();
    } else {
      showToast(res.message ?? "Gagal menyimpan", "error");
    }
    setSaving(false);
  };

  const handleDelete = async () => {
    if (!deleteId) return;
    const res = await newsApi.delete(deleteId);
    if (res.success) { showToast("Berita dihapus", "success"); load(); }
    else showToast(res.message ?? "Gagal menghapus", "error");
    setDeleteId(null);
  };

  const handleToggleStatus = async (id: number, current: NewsStatus) => {
    const next: NewsStatus = current === "PUBLISH" ? "DRAFT" : "PUBLISH";
    const res = await newsApi.toggleStatus(id, next);
    if (res.success) { showToast(`Status diubah: ${next}`, "success"); load(); }
  };

  const statusColor = (s: string) => s === "PUBLISH" ? "green" : s === "DRAFT" ? "yellow" : "gray";
  const totalPages = Math.ceil(total / 10);

  return (
    <div>
      <PageHeader title="📰 Berita & Artikel" subtitle={`${total} total artikel`}
        action={<Btn onClick={openCreate}>+ Berita Baru</Btn>} />

      {/* Filters */}
      <div style={{ display: "flex", gap: 12, marginBottom: 20, flexWrap: "wrap" }}>
        <SearchBar value={search} onChange={v => { setSearch(v); setPage(1); }} placeholder="Cari judul berita..." />
        <select value={filterStatus} onChange={e => { setFilterStatus(e.target.value); setPage(1); }}
          style={{ padding: "8px 14px", borderRadius: 9, border: "1.5px solid #dde4f0", fontSize: "0.82rem", color: "#374a7a", background: "#fff" }}>
          <option value="">Semua Status</option>
          {STATUSES.map(s => <option key={s.value} value={s.value}>{s.label}</option>)}
        </select>
        <select value={filterCat} onChange={e => { setFilterCat(e.target.value); setPage(1); }}
          style={{ padding: "8px 14px", borderRadius: 9, border: "1.5px solid #dde4f0", fontSize: "0.82rem", color: "#374a7a", background: "#fff" }}>
          <option value="">Semua Kategori</option>
          {CATS.map(c => <option key={c} value={c}>{c}</option>)}
        </select>
      </div>

      {/* Table */}
      <div style={{ background: "#fff", borderRadius: 16, border: "1px solid #e8edf8", overflow: "hidden", boxShadow: "0 2px 12px rgba(10,22,40,0.05)" }}>
        {loading ? (
          <div style={{ padding: "60px", textAlign: "center", color: "#6b7fa8" }}>⏳ Memuat data...</div>
        ) : items.length === 0 ? (
          <div style={{ padding: "60px", textAlign: "center", color: "#6b7fa8" }}>
            <div style={{ fontSize: "2rem", marginBottom: 8 }}>📭</div>
            <div>Belum ada berita</div>
          </div>
        ) : (
          <table style={{ width: "100%", borderCollapse: "collapse", fontSize: "0.83rem" }}>
            <thead><tr style={{ background: "#f8faff", borderBottom: "2px solid #e8edf8" }}>
              {["Thumbnail","Judul","Kategori","Status","Views","Tanggal","Aksi"].map(h =>
                <th key={h} style={{ padding: "12px 16px", textAlign: "left", fontSize: "0.7rem", fontWeight: 700, color: "#374a7a", textTransform: "uppercase", letterSpacing: "0.5px" }}>{h}</th>)}
            </tr></thead>
            <tbody>
              {items.map((item, i) => (
                <tr key={item.id} style={{ borderBottom: i < items.length - 1 ? "1px solid #f0f4ff" : "none" }}
                  onMouseEnter={e => (e.currentTarget.style.background = "#fafbff")}
                  onMouseLeave={e => (e.currentTarget.style.background = "transparent")}>
                  <td style={{ padding: "12px 16px" }}>
                    {item.thumbnail ? (
                      <img src={item.thumbnail} alt="" style={{ width: 56, height: 40, borderRadius: 6, objectFit: "cover", background: "#f0f4ff" }} />
                    ) : (
                      <div style={{ width: 56, height: 40, borderRadius: 6, background: "#f0f4ff", display: "flex", alignItems: "center", justifyContent: "center", fontSize: "1.2rem" }}>📄</div>
                    )}
                  </td>
                  <td style={{ padding: "12px 16px", maxWidth: 280 }}>
                    <div style={{ fontWeight: 600, color: "#0b1a38", whiteSpace: "nowrap", overflow: "hidden", textOverflow: "ellipsis", maxWidth: 260 }}>{item.title}</div>
                    {item.featured && <span style={{ fontSize: "0.65rem", background: "#fef3c7", color: "#92400e", padding: "2px 6px", borderRadius: 4, fontWeight: 600 }}>⭐ Featured</span>}
                  </td>
                  <td style={{ padding: "12px 16px" }}><Badge color="blue">{item.category}</Badge></td>
                  <td style={{ padding: "12px 16px" }}>
                    <button onClick={() => handleToggleStatus(item.id, item.status)} style={{ background: "none", border: "none", cursor: "pointer" }}>
                      <Badge color={statusColor(item.status)}>{item.status}</Badge>
                    </button>
                  </td>
                  <td style={{ padding: "12px 16px", color: "#6b7fa8" }}>{item.viewCount} 👁</td>
                  <td style={{ padding: "12px 16px", color: "#6b7fa8", fontSize: "0.75rem" }}>
                    {item.publishedAt ? new Date(item.publishedAt).toLocaleDateString("id-ID") : new Date(item.createdAt).toLocaleDateString("id-ID")}
                  </td>
                  <td style={{ padding: "12px 16px" }}>
                    <div style={{ display: "flex", gap: 6 }}>
                      <button onClick={() => openEdit(item)}
                        style={{ padding: "5px 12px", borderRadius: 7, border: "1px solid #dde4f0", background: "#fff", cursor: "pointer", fontSize: "0.75rem", color: "#374a7a", fontWeight: 600 }}>✏️ Edit</button>
                      <button onClick={() => setDeleteId(item.id)}
                        style={{ padding: "5px 12px", borderRadius: 7, border: "1px solid #fca5a5", background: "#fff", cursor: "pointer", fontSize: "0.75rem", color: "#dc2626", fontWeight: 600 }}>🗑 Hapus</button>
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        )}

        {/* Pagination */}
        {totalPages > 1 && (
          <div style={{ display: "flex", justifyContent: "center", gap: 8, padding: 20, borderTop: "1px solid #f0f4ff" }}>
            <button disabled={page === 1} onClick={() => setPage(p => p - 1)}
              style={{ padding: "6px 14px", borderRadius: 8, border: "1px solid #dde4f0", background: "#fff", cursor: page === 1 ? "not-allowed" : "pointer", color: "#374a7a", fontWeight: 600, fontSize: "0.78rem" }}>← Prev</button>
            <span style={{ padding: "6px 14px", fontSize: "0.78rem", color: "#6b7fa8" }}>{page} / {totalPages}</span>
            <button disabled={page === totalPages} onClick={() => setPage(p => p + 1)}
              style={{ padding: "6px 14px", borderRadius: 8, border: "1px solid #dde4f0", background: "#fff", cursor: page === totalPages ? "not-allowed" : "pointer", color: "#374a7a", fontWeight: 600, fontSize: "0.78rem" }}>Next →</button>
          </div>
        )}
      </div>

      {/* Create/Edit Modal */}
      <Modal open={showModal} onClose={() => setShowModal(false)} title={editItem ? "Edit Berita" : "Tambah Berita Baru"} width={720}>
        <div style={{ display: "flex", flexDirection: "column", gap: 16 }}>
          <Input label="Judul (ID) *" value={form.title} onChange={v => setForm(f => ({ ...f, title: v }))} placeholder="Judul berita dalam Bahasa Indonesia" />
          <Input label="Judul (EN)" value={form.titleEn} onChange={v => setForm(f => ({ ...f, titleEn: v }))} placeholder="Title in English (optional)" />
          <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 16 }}>
            <Select label="Kategori *" value={form.category} onChange={v => setForm(f => ({ ...f, category: v }))} options={CATS.map(c => ({ value: c, label: c }))} />
            <Select label="Status *" value={form.status} onChange={v => setForm(f => ({ ...f, status: v as NewsStatus }))} options={STATUSES.map(s => ({ value: s.value, label: s.label }))} />
          </div>
          <Textarea label="Ringkasan" value={form.excerpt} onChange={v => setForm(f => ({ ...f, excerpt: v }))} placeholder="Ringkasan singkat untuk preview berita..." rows={3} />
          <Textarea label="Isi Konten (HTML) *" value={form.content} onChange={v => setForm(f => ({ ...f, content: v }))} placeholder="<p>Isi berita lengkap...</p>" rows={8} />
          <Input label="Tags (pisahkan dengan koma)" value={form.tags} onChange={v => setForm(f => ({ ...f, tags: v }))} placeholder="teknologi, pendidikan, prestasi" />
          <div>
            <label style={{ display: "block", fontSize: "0.78rem", fontWeight: 600, color: "#374a7a", marginBottom: 6 }}>Thumbnail</label>
            <input ref={thumbRef} type="file" accept="image/*"
              style={{ padding: "8px", borderRadius: 9, border: "1.5px solid #dde4f0", width: "100%", background: "#fafbff", fontSize: "0.82rem" }} />
          </div>
          <label style={{ display: "flex", alignItems: "center", gap: 10, cursor: "pointer" }}>
            <input type="checkbox" checked={form.featured} onChange={e => setForm(f => ({ ...f, featured: e.target.checked }))} style={{ width: 16, height: 16 }} />
            <span style={{ fontSize: "0.82rem", color: "#374a7a", fontWeight: 600 }}>⭐ Tampilkan sebagai berita unggulan</span>
          </label>
          <div style={{ display: "flex", gap: 12, justifyContent: "flex-end", paddingTop: 8, borderTop: "1px solid #f0f4ff" }}>
            <Btn variant="secondary" onClick={() => setShowModal(false)}>Batal</Btn>
            <Btn onClick={handleSave} loading={saving}>{editItem ? "Simpan Perubahan" : "Buat Berita"}</Btn>
          </div>
        </div>
      </Modal>

      {/* Delete confirm */}
      <Modal open={!!deleteId} onClose={() => setDeleteId(null)} title="Konfirmasi Hapus" width={400}>
        <p style={{ color: "#374a7a", marginBottom: 20 }}>Berita ini akan dihapus permanen. Yakin?</p>
        <div style={{ display: "flex", gap: 12, justifyContent: "flex-end" }}>
          <Btn variant="secondary" onClick={() => setDeleteId(null)}>Batal</Btn>
          <Btn variant="danger" onClick={handleDelete}>Ya, Hapus</Btn>
        </div>
      </Modal>
    </div>
  );
}
