"use client";
import { useState, useEffect, useRef } from "react";
import { mediaApi, type MediaItem } from "../../../lib/api";
import { useAdmin } from "../context/AdminContext";
import { PageHeader, Btn, Modal } from "../components/UI";

const fmtSize = (b: number) => b > 1048576 ? `${(b/1048576).toFixed(1)} MB` : `${(b/1024).toFixed(0)} KB`;

export default function MediaPage() {
  const { showToast } = useAdmin();
  const [items, setItems] = useState<MediaItem[]>([]);
  const [loading, setLoading] = useState(true);
  const [view, setView] = useState<"grid"|"list">("grid");
  const [selected, setSelected] = useState<number[]>([]);
  const [previewItem, setPreviewItem] = useState<MediaItem | null>(null);
  const [uploading, setUploading] = useState(false);
  const [uploadProgress, setUploadProgress] = useState(0);
  const [filterType, setFilterType] = useState("");
  const [page, setPage] = useState(1);
  const [total, setTotal] = useState(0);
  const fileRef = useRef<HTMLInputElement>(null);

  const load = async () => {
    setLoading(true);
    const params: Record<string, string> = { page: String(page), limit: "24" };
    if (filterType) params.type = filterType;
    const res = await mediaApi.list(params);
    if (res.success && res.data) { setItems(res.data.items); setTotal(res.data.pagination.total); }
    setLoading(false);
  };

  useEffect(() => { load(); }, [page, filterType]);

  const handleUpload = async (files: FileList | null) => {
    if (!files || files.length === 0) return;
    setUploading(true);
    setUploadProgress(0);
    const folder = "general";
    let uploaded = 0;
    for (const file of Array.from(files)) {
      await mediaApi.upload(file, folder, (p) => setUploadProgress(Math.round((uploaded * 100 + p) / files.length)));
      uploaded++;
    }
    setUploadProgress(100);
    showToast(`${files.length} file berhasil diunggah`, "success");
    setUploading(false);
    load();
  };

  const handleDelete = async (id: number) => {
    const res = await mediaApi.delete(id);
    if (res.success) { showToast("File dihapus", "success"); load(); }
    else showToast("Gagal menghapus", "error");
  };

  const handleBulkDelete = async () => {
    if (!selected.length) return;
    const res = await mediaApi.bulkDelete(selected);
    if (res.success) { showToast(`${selected.length} file dihapus`, "success"); setSelected([]); load(); }
  };

  const toggleSelect = (id: number) => setSelected(s => s.includes(id) ? s.filter(x => x !== id) : [...s, id]);
  const totalPages = Math.ceil(total / 24);

  return (
    <div>
      <PageHeader title="🖼️ Media Library" subtitle={`${total} file tersimpan`}
        action={
          <div style={{ display: "flex", gap: 10 }}>
            {selected.length > 0 && <Btn variant="danger" onClick={handleBulkDelete}>🗑 Hapus {selected.length}</Btn>}
            <Btn onClick={() => fileRef.current?.click()} loading={uploading}>
              {uploading ? `Upload ${uploadProgress}%` : "⬆️ Upload File"}
            </Btn>
          </div>
        } />

      <input ref={fileRef} type="file" multiple accept="image/*,video/*,.pdf,.doc,.docx,.xlsx"
        style={{ display: "none" }} onChange={e => handleUpload(e.target.files)} />

      {/* Upload progress bar */}
      {uploading && (
        <div style={{ marginBottom: 16, background: "#fff", borderRadius: 12, padding: "14px 18px", border: "1px solid #e8edf8" }}>
          <div style={{ fontSize: "0.8rem", fontWeight: 600, color: "#163360", marginBottom: 8 }}>⬆️ Mengupload... {uploadProgress}%</div>
          <div style={{ height: 6, background: "#e8edf8", borderRadius: 9999, overflow: "hidden" }}>
            <div style={{ height: "100%", background: "linear-gradient(90deg,#2563eb,#1b4590)", width: `${uploadProgress}%`, transition: "width .3s ease", borderRadius: 9999 }} />
          </div>
        </div>
      )}

      {/* Drag & Drop zone */}
      <div
        onDragOver={e => { e.preventDefault(); (e.currentTarget as HTMLElement).style.background = "#eff6ff"; }}
        onDragLeave={e => { (e.currentTarget as HTMLElement).style.background = "#fafbff"; }}
        onDrop={e => { e.preventDefault(); (e.currentTarget as HTMLElement).style.background = "#fafbff"; handleUpload(e.dataTransfer.files); }}
        onClick={() => fileRef.current?.click()}
        style={{ border: "2px dashed #bfdbfe", borderRadius: 14, padding: "24px", textAlign: "center", cursor: "pointer", marginBottom: 20, background: "#fafbff", transition: "background .2s" }}>
        <div style={{ fontSize: "2rem", marginBottom: 6 }}>📂</div>
        <div style={{ fontSize: "0.83rem", color: "#374a7a", fontWeight: 600 }}>Drag & drop file di sini, atau klik untuk pilih</div>
        <div style={{ fontSize: "0.73rem", color: "#6b7fa8", marginTop: 3 }}>JPG, PNG, GIF, WEBP, MP4, PDF, DOC • Maks 50MB</div>
      </div>

      {/* Controls */}
      <div style={{ display: "flex", gap: 12, marginBottom: 16, alignItems: "center" }}>
        <select value={filterType} onChange={e => { setFilterType(e.target.value); setPage(1); }}
          style={{ padding: "8px 14px", borderRadius: 9, border: "1.5px solid #dde4f0", fontSize: "0.82rem", color: "#374a7a", background: "#fff" }}>
          <option value="">Semua Tipe</option>
          {["IMAGE","VIDEO","DOCUMENT","OTHER"].map(t => <option key={t} value={t}>{t}</option>)}
        </select>
        <div style={{ flex: 1 }} />
        {["grid","list"].map(v => (
          <button key={v} onClick={() => setView(v as "grid"|"list")}
            style={{ padding: "7px 12px", borderRadius: 8, border: "1.5px solid #dde4f0", background: view === v ? "#2563eb" : "#fff", color: view === v ? "#fff" : "#374a7a", cursor: "pointer", fontSize: "0.82rem", fontWeight: 600 }}>
            {v === "grid" ? "⊞ Grid" : "☰ List"}
          </button>
        ))}
      </div>

      {loading ? (
        <div style={{ textAlign: "center", padding: "60px", color: "#6b7fa8" }}>⏳ Memuat media...</div>
      ) : view === "grid" ? (
        <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fill, minmax(160px, 1fr))", gap: 12, marginBottom: 20 }}>
          {items.map(item => (
            <div key={item.id} onClick={() => setPreviewItem(item)}
              style={{ borderRadius: 12, overflow: "hidden", border: `2px solid ${selected.includes(item.id) ? "#2563eb" : "#e8edf8"}`, cursor: "pointer", background: "#fff", position: "relative", boxShadow: "0 2px 8px rgba(10,22,40,0.05)" }}>
              <div onClick={e => { e.stopPropagation(); toggleSelect(item.id); }}
                style={{ position: "absolute", top: 7, left: 7, width: 18, height: 18, borderRadius: 5, border: `2px solid ${selected.includes(item.id) ? "#2563eb" : "#fff"}`, background: selected.includes(item.id) ? "#2563eb" : "rgba(255,255,255,0.8)", display: "flex", alignItems: "center", justifyContent: "center", zIndex: 2, cursor: "pointer" }}>
                {selected.includes(item.id) && <span style={{ color: "#fff", fontSize: "0.65rem", fontWeight: 700 }}>✓</span>}
              </div>
              {item.type === "IMAGE" ? (
                <img src={item.url} alt={item.alt ?? ""} style={{ width: "100%", height: 120, objectFit: "cover", display: "block" }} />
              ) : (
                <div style={{ width: "100%", height: 120, background: "#f0f4ff", display: "flex", alignItems: "center", justifyContent: "center", fontSize: "2.5rem" }}>
                  {item.type === "VIDEO" ? "🎬" : item.type === "DOCUMENT" ? "📄" : "📎"}
                </div>
              )}
              <div style={{ padding: "8px 10px" }}>
                <div style={{ fontSize: "0.72rem", fontWeight: 600, color: "#0b1a38", overflow: "hidden", textOverflow: "ellipsis", whiteSpace: "nowrap" }}>{item.originalName}</div>
                <div style={{ fontSize: "0.66rem", color: "#6b7fa8" }}>{fmtSize(item.size)}</div>
              </div>
            </div>
          ))}
        </div>
      ) : (
        <div style={{ background: "#fff", borderRadius: 16, border: "1px solid #e8edf8", overflow: "hidden" }}>
          <table style={{ width: "100%", borderCollapse: "collapse", fontSize: "0.83rem" }}>
            <thead><tr style={{ background: "#f8faff", borderBottom: "2px solid #e8edf8" }}>
              {["","Preview","Nama","Tipe","Ukuran","Tanggal","Aksi"].map(h =>
                <th key={h} style={{ padding: "12px 16px", textAlign: "left", fontSize: "0.7rem", fontWeight: 700, color: "#374a7a", textTransform: "uppercase" }}>{h}</th>)}
            </tr></thead>
            <tbody>
              {items.map((item, i) => (
                <tr key={item.id} style={{ borderBottom: i < items.length-1 ? "1px solid #f0f4ff" : "none" }}>
                  <td style={{ padding: "10px 16px" }}>
                    <input type="checkbox" checked={selected.includes(item.id)} onChange={() => toggleSelect(item.id)} style={{ width: 14, height: 14 }} />
                  </td>
                  <td style={{ padding: "10px 16px" }}>
                    {item.type === "IMAGE" ? <img src={item.url} alt="" style={{ width: 48, height: 36, objectFit: "cover", borderRadius: 6 }} />
                      : <div style={{ width: 48, height: 36, background: "#f0f4ff", borderRadius: 6, display: "flex", alignItems: "center", justifyContent: "center", fontSize: "1.3rem" }}>{item.type === "VIDEO" ? "🎬" : "📄"}</div>}
                  </td>
                  <td style={{ padding: "10px 16px", maxWidth: 200 }}>
                    <div style={{ fontWeight: 600, color: "#0b1a38", overflow: "hidden", textOverflow: "ellipsis", whiteSpace: "nowrap" }}>{item.originalName}</div>
                    <div style={{ fontSize: "0.68rem", color: "#6b7fa8" }}>{item.folder}</div>
                  </td>
                  <td style={{ padding: "10px 16px", color: "#6b7fa8", fontSize: "0.75rem" }}>{item.type}</td>
                  <td style={{ padding: "10px 16px", color: "#6b7fa8", fontSize: "0.75rem" }}>{fmtSize(item.size)}</td>
                  <td style={{ padding: "10px 16px", color: "#6b7fa8", fontSize: "0.75rem" }}>{new Date(item.createdAt).toLocaleDateString("id-ID")}</td>
                  <td style={{ padding: "10px 16px" }}>
                    <div style={{ display: "flex", gap: 6 }}>
                      <a href={item.url} target="_blank" style={{ padding: "5px 12px", borderRadius: 7, border: "1px solid #dde4f0", background: "#fff", cursor: "pointer", fontSize: "0.75rem", color: "#374a7a", textDecoration: "none", fontWeight: 600 }}>🔗 Buka</a>
                      <button onClick={() => handleDelete(item.id)} style={{ padding: "5px 12px", borderRadius: 7, border: "1px solid #fca5a5", background: "#fff", cursor: "pointer", fontSize: "0.75rem", color: "#dc2626", fontWeight: 600 }}>🗑</button>
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}

      {/* Pagination */}
      {totalPages > 1 && (
        <div style={{ display: "flex", justifyContent: "center", gap: 8, padding: "16px 0" }}>
          <button disabled={page===1} onClick={() => setPage(p=>p-1)} style={{ padding: "6px 14px", borderRadius: 8, border: "1px solid #dde4f0", background: "#fff", cursor: page===1?"not-allowed":"pointer", color: "#374a7a", fontWeight: 600, fontSize: "0.78rem" }}>← Prev</button>
          <span style={{ padding: "6px 14px", fontSize: "0.78rem", color: "#6b7fa8" }}>{page} / {totalPages}</span>
          <button disabled={page===totalPages} onClick={() => setPage(p=>p+1)} style={{ padding: "6px 14px", borderRadius: 8, border: "1px solid #dde4f0", background: "#fff", cursor: page===totalPages?"not-allowed":"pointer", color: "#374a7a", fontWeight: 600, fontSize: "0.78rem" }}>Next →</button>
        </div>
      )}

      {/* Preview Modal */}
      <Modal open={!!previewItem} onClose={() => setPreviewItem(null)} title={previewItem?.originalName ?? ""} width={600}>
        {previewItem && (
          <div style={{ textAlign: "center" }}>
            {previewItem.type === "IMAGE" && <img src={previewItem.url} alt="" style={{ maxWidth: "100%", maxHeight: 360, borderRadius: 10, objectFit: "contain" }} />}
            <div style={{ marginTop: 16, display: "grid", gridTemplateColumns: "1fr 1fr", gap: 8, textAlign: "left", fontSize: "0.78rem" }}>
              {[["URL", previewItem.url], ["Ukuran", fmtSize(previewItem.size)], ["Tipe", previewItem.mimeType], ["Folder", previewItem.folder]].map(([k, v]) => (
                <div key={k} style={{ background: "#f8faff", borderRadius: 8, padding: "8px 12px" }}>
                  <div style={{ fontWeight: 600, color: "#374a7a", marginBottom: 2 }}>{k}</div>
                  <div style={{ color: "#6b7fa8", wordBreak: "break-all" }}>{v}</div>
                </div>
              ))}
            </div>
            <div style={{ display: "flex", gap: 10, justifyContent: "center", marginTop: 16 }}>
              <a href={previewItem.url} target="_blank" style={{ padding: "8px 18px", borderRadius: 9, border: "1px solid #dde4f0", background: "#fff", color: "#374a7a", textDecoration: "none", fontSize: "0.82rem", fontWeight: 600 }}>🔗 Buka URL</a>
              <button onClick={() => { handleDelete(previewItem.id); setPreviewItem(null); }}
                style={{ padding: "8px 18px", borderRadius: 9, border: "1px solid #fca5a5", background: "#fff", cursor: "pointer", color: "#dc2626", fontSize: "0.82rem", fontWeight: 600 }}>🗑 Hapus</button>
            </div>
          </div>
        )}
      </Modal>
    </div>
  );
}
