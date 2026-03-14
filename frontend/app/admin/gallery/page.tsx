"use client";
import { useState, useEffect, useRef } from "react";
import { galleryApi } from "../../../lib/api";
import { PageHeader, Btn } from "../components/UI";

interface GalleryItem {
  id: number; title: string; description?: string; imageUrl: string; category: string; createdAt: string;
}

const CATEGORIES = ["Laboratorium","Kegiatan","Prestasi","Wisuda","Seminar","Olahraga","KKN","Penelitian","Lainnya"];
const UPLOAD_URL = process.env.NEXT_PUBLIC_UPLOAD_URL || "http://localhost:5000";

export default function AdminGalleryPage() {
  const [items, setItems] = useState<GalleryItem[]>([]);
  const [loading, setLoading] = useState(true);
  const [showModal, setShowModal] = useState(false);
  const [delId, setDelId] = useState<number|null>(null);
  const [saving, setSaving] = useState(false);
  const [filter, setFilter] = useState("");
  const [preview, setPreview] = useState<string|null>(null);
  const [form, setForm] = useState({ title:"", description:"", category:"Kegiatan" });
  const fileRef = useRef<HTMLInputElement>(null);

  const load = () => {
    setLoading(true);
    galleryApi.list({ limit:"100" }).then(res => {
      if (res.success) {
        const data = res.data as { items?: GalleryItem[] } | GalleryItem[];
        setItems(Array.isArray(data) ? data : (data as { items?: GalleryItem[] }).items ?? []);
      }
      setLoading(false);
    });
  };

  useEffect(() => { load(); }, []);

  const handleFile = (e: React.ChangeEvent<HTMLInputElement>) => {
    const f = e.target.files?.[0];
    if (f) setPreview(URL.createObjectURL(f));
  };

  const handleSubmit = async () => {
    if (!fileRef.current?.files?.[0]) return alert("Pilih gambar terlebih dahulu");
    if (!form.title.trim()) return alert("Judul wajib diisi");
    setSaving(true);
    try {
      const fd = new FormData();
      fd.append("image", fileRef.current.files[0]);
      fd.append("title", form.title);
      fd.append("category", form.category);
      if (form.description) fd.append("description", form.description);
      const res = await galleryApi.create(fd);
      if (res.success) {
        setShowModal(false); setForm({ title:"", description:"", category:"Kegiatan" }); setPreview(null);
        if (fileRef.current) fileRef.current.value = "";
        load();
      } else alert("Gagal upload: " + res.message);
    } catch { alert("Terjadi kesalahan"); }
    finally { setSaving(false); }
  };

  const handleDelete = async (id: number) => {
    if (!confirm("Hapus foto ini?")) return;
    const res = await galleryApi.delete(id);
    if (res.success) load();
    else alert("Gagal menghapus");
  };

  const imgUrl = (url: string) => url.startsWith("http") ? url : `${UPLOAD_URL}${url}`;
  const filtered = filter ? items.filter(i => i.category === filter) : items;

  return (
    <div>
      <PageHeader title="🖼️ Kelola Galeri" sub={`${items.length} foto tersimpan`}
        action={<Btn icon="+" onClick={() => setShowModal(true)}>Upload Foto</Btn>} />

      {/* Category filter */}
      <div style={{ display:"flex", gap:8, flexWrap:"wrap", marginBottom:24 }}>
        {["Semua", ...CATEGORIES].map(c => (
          <button key={c} onClick={() => setFilter(c === "Semua" ? "" : c)}
            style={{ padding:"6px 14px", borderRadius:20, fontSize:".78rem", fontWeight:600, border:"1.5px solid", borderColor:filter===(c==="Semua"?"":c)?"#2563eb":"#e8edf8", background:filter===(c==="Semua"?"":c)?"#2563eb":"#fff", color:filter===(c==="Semua"?"":c)?"#fff":"#374a7a", cursor:"pointer" }}>
            {c}
          </button>
        ))}
      </div>

      {loading ? (
        <div style={{ textAlign:"center", padding:60, color:"#6b7fa8" }}>⏳ Memuat galeri...</div>
      ) : filtered.length === 0 ? (
        <div style={{ textAlign:"center", padding:60, color:"#6b7fa8" }}>
          <div style={{ fontSize:"3rem", marginBottom:12 }}>🖼️</div>
          <p>Belum ada foto{filter ? ` di kategori "${filter}"` : ""}.</p>
          <Btn onClick={() => setShowModal(true)}>Upload Foto Pertama</Btn>
        </div>
      ) : (
        <div style={{ display:"grid", gridTemplateColumns:"repeat(4,1fr)", gap:16 }}>
          {filtered.map(item => (
            <div key={item.id} style={{ borderRadius:14, overflow:"hidden", border:"1px solid #e8edf8", boxShadow:"0 2px 10px rgba(10,22,40,.06)", background:"#fff", position:"relative",  }}>
              <div style={{ position:"relative", aspectRatio:"4/3", overflow:"hidden" }}>
                <img src={imgUrl(item.imageUrl)} alt={item.title} style={{ width:"100%", height:"100%", objectFit:"cover" }} onError={e => { (e.currentTarget as HTMLImageElement).src=""; }} />
                <div style={{ position:"absolute", inset:0, background:"rgba(0,0,0,.5)", opacity:0, transition:"opacity .2s", display:"flex", alignItems:"center", justifyContent:"center", gap:8 }}
                  onMouseEnter={e => (e.currentTarget as HTMLElement).style.opacity="1"}
                  onMouseLeave={e => (e.currentTarget as HTMLElement).style.opacity="0"}>
                  <a href={imgUrl(item.imageUrl)} target="_blank" rel="noopener noreferrer"
                    style={{ padding:"6px 12px", borderRadius:8, background:"rgba(255,255,255,.9)", color:"#08112a", fontSize:".75rem", fontWeight:700 }}>🔍 Lihat</a>
                  <button onClick={() => handleDelete(item.id)}
                    style={{ padding:"6px 12px", borderRadius:8, background:"#ef4444", color:"#fff", fontSize:".75rem", fontWeight:700, border:"none", cursor:"pointer" }}>🗑️ Hapus</button>
                </div>
              </div>
              <div style={{ padding:"10px 12px" }}>
                <div style={{ fontWeight:700, color:"#08112a", fontSize:".83rem", marginBottom:3, overflow:"hidden", textOverflow:"ellipsis", whiteSpace:"nowrap" }}>{item.title}</div>
                <div style={{ display:"flex", justifyContent:"space-between", alignItems:"center" }}>
                  <span style={{ fontSize:".68rem", padding:"2px 8px", borderRadius:10, background:"#eff6ff", color:"#2563eb", fontWeight:600 }}>{item.category}</span>
                  <span style={{ fontSize:".65rem", color:"#6b7fa8" }}>{new Date(item.createdAt).toLocaleDateString("id-ID")}</span>
                </div>
              </div>
            </div>
          ))}
        </div>
      )}

      {/* Upload Modal */}
      {showModal && (
        <div style={{ position:"fixed", inset:0, background:"rgba(0,0,0,.5)", zIndex:9999, display:"flex", alignItems:"center", justifyContent:"center", padding:24 }}>
          <div style={{ background:"#fff", borderRadius:20, padding:"36px 40px", maxWidth:520, width:"100%", boxShadow:"0 20px 60px rgba(0,0,0,.3)" }}>
            <div style={{ display:"flex", justifyContent:"space-between", alignItems:"center", marginBottom:24 }}>
              <h3 style={{ fontFamily:"var(--font-sora,sans-serif)", fontWeight:800, color:"#08112a", fontSize:"1.1rem" }}>📸 Upload Foto Galeri</h3>
              <button onClick={() => { setShowModal(false); setPreview(null); }} style={{ width:32, height:32, borderRadius:8, border:"1px solid #e8edf8", background:"#f8faff", cursor:"pointer", fontSize:"1rem" }}>✕</button>
            </div>
            <div style={{ marginBottom:16 }}>
              <label style={{ display:"block", fontSize:".82rem", fontWeight:700, color:"#374a7a", marginBottom:6 }}>Judul Foto *</label>
              <input value={form.title} onChange={e => setForm({...form, title:e.target.value})} placeholder="Masukkan judul foto..."
                style={{ width:"100%", padding:"10px 14px", borderRadius:10, border:"1.5px solid #e8edf8", fontSize:".88rem", fontFamily:"inherit", outline:"none" }} />
            </div>
            <div style={{ marginBottom:16 }}>
              <label style={{ display:"block", fontSize:".82rem", fontWeight:700, color:"#374a7a", marginBottom:6 }}>Kategori</label>
              <select value={form.category} onChange={e => setForm({...form, category:e.target.value})}
                style={{ width:"100%", padding:"10px 14px", borderRadius:10, border:"1.5px solid #e8edf8", fontSize:".88rem", fontFamily:"inherit", outline:"none", background:"#fff" }}>
                {CATEGORIES.map(c => <option key={c}>{c}</option>)}
              </select>
            </div>
            <div style={{ marginBottom:16 }}>
              <label style={{ display:"block", fontSize:".82rem", fontWeight:700, color:"#374a7a", marginBottom:6 }}>Deskripsi (opsional)</label>
              <textarea rows={2} value={form.description} onChange={e => setForm({...form, description:e.target.value})} placeholder="Keterangan singkat..."
                style={{ width:"100%", padding:"10px 14px", borderRadius:10, border:"1.5px solid #e8edf8", fontSize:".88rem", fontFamily:"inherit", outline:"none", resize:"vertical" }} />
            </div>
            <div style={{ marginBottom:20 }}>
              <label style={{ display:"block", fontSize:".82rem", fontWeight:700, color:"#374a7a", marginBottom:6 }}>File Gambar * (JPG, PNG, maks 5MB)</label>
              <input ref={fileRef} type="file" accept="image/*" onChange={handleFile} style={{ width:"100%", padding:"10px", borderRadius:10, border:"1.5px solid #e8edf8", fontSize:".85rem" }} />
              {preview && <img src={preview} alt="preview" style={{ width:"100%", maxHeight:180, objectFit:"cover", borderRadius:10, marginTop:10 }} />}
            </div>
            <div style={{ display:"flex", gap:10, justifyContent:"flex-end" }}>
              <Btn variant="ghost" onClick={() => { setShowModal(false); setPreview(null); }}>Batal</Btn>
              <Btn onClick={handleSubmit} loading={saving}>Upload Foto</Btn>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
