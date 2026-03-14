"use client";
import { useState, useEffect, useCallback } from "react";
import { useSearchParams } from "next/navigation";
import Navbar from "../components/Navbar";
import Footer from "../components/Footer";
import Topbar from "../components/Topbar";
import { Suspense } from "react";

const API = process.env.NEXT_PUBLIC_API_URL || "http://localhost:5000/api";
const UPLOAD = process.env.NEXT_PUBLIC_UPLOAD_URL || "http://localhost:5000";
const EMOJI_MAP: Record<string, string> = { Laboratorium:"🖥️", Kegiatan:"👥", Prestasi:"🏆", Wisuda:"🎓", Seminar:"🎤", Olahraga:"⚽", KKN:"🌾", Penelitian:"🔬" };

interface GalleryItem { id:number; title:string; imageUrl:string; category:string; createdAt:string; }

function GaleriContent() {
  const searchParams = useSearchParams();
  const category = searchParams.get("category") ?? "";
  const [items, setItems] = useState<GalleryItem[]>([]);
  const [categories, setCategories] = useState<string[]>([]);
  const [loading, setLoading] = useState(true);

  const load = useCallback(async () => {
    setLoading(true);
    try {
      const qs = new URLSearchParams({ limit:"100" });
      if (category) qs.set("category", category);
      const res = await fetch(`${API}/gallery?${qs}`);
      if (!res.ok) return;
      const d = await res.json();
      const list: GalleryItem[] = d.data?.items ?? d.data ?? [];
      setItems(list);
      if (!category) {
        const cats: string[] = [...new Set(list.map((i: GalleryItem) => i.category).filter(Boolean))];
        setCategories(cats);
      }
    } finally { setLoading(false); }
  }, [category]);

  useEffect(() => { load(); }, [load]);

  const imgUrl = (url: string) => url.startsWith("http") ? url : `${UPLOAD}${url}`;

  return (
    <>
      <div style={{ display:"flex", gap:8, flexWrap:"wrap", marginBottom:36 }}>
        {[{label:"🖼️ Semua", value:""}, ...categories.map(c => ({ label:`${EMOJI_MAP[c]??""} ${c}`, value:c }))].map(cat => (
          <a key={cat.value} href={`/galeri${cat.value?`?category=${cat.value}`:""}`}
            style={{ padding:"8px 18px", borderRadius:50, fontSize:".8rem", fontWeight:600, border:"1.5px solid", borderColor:category===cat.value?"#2563eb":"#e8edf8", background:category===cat.value?"#2563eb":"#fff", color:category===cat.value?"#fff":"#374a7a" }}>
            {cat.label}
          </a>
        ))}
      </div>
      {loading ? (
        <div style={{ textAlign:"center", padding:80, color:"#6b7fa8" }}>⏳ Memuat galeri...</div>
      ) : items.length === 0 ? (
        <div style={{ textAlign:"center", padding:80, color:"#6b7fa8" }}>
          <div style={{ fontSize:"4rem", marginBottom:16 }}>🖼️</div>
          <p>Galeri belum tersedia{category ? ` untuk kategori "${category}"` : ""}.</p>
        </div>
      ) : (
        <div style={{ columns:"4 200px", gap:16 }}>
          {items.map((item) => (
            <div key={item.id} style={{ breakInside:"avoid", marginBottom:16, borderRadius:14, overflow:"hidden", position:"relative", border:"2px solid #fff", boxShadow:"0 4px 16px rgba(10,22,40,.08)", display:"block" }}>
              <img src={imgUrl(item.imageUrl)} alt={item.title} style={{ width:"100%", display:"block", objectFit:"cover" }} />
              <div style={{ position:"absolute", bottom:0, left:0, right:0, background:"linear-gradient(to top,rgba(0,0,0,.75) 0%,transparent 100%)", padding:"20px 14px 12px" }}>
                <div style={{ fontSize:".78rem", fontWeight:700, color:"#fff" }}>{item.title}</div>
                {item.category && <div style={{ fontSize:".65rem", color:"rgba(255,255,255,.7)", marginTop:2 }}>{item.category}</div>}
              </div>
            </div>
          ))}
        </div>
      )}
    </>
  );
}

export default function GaleriPage() {
  return (
    <>
      <Topbar />
      <Navbar />
      <main style={{ background:"#f4f7fc" }}>
        <div style={{ background:"linear-gradient(135deg,#08112a,#1b4590)", padding:"56px 24px 48px", textAlign:"center" }}>
          <div style={{ display:"inline-flex", alignItems:"center", gap:8, background:"rgba(37,99,235,.2)", border:"1px solid rgba(37,99,235,.4)", borderRadius:50, padding:"6px 18px", fontSize:".77rem", fontWeight:700, color:"#93c5fd", marginBottom:16 }}>🖼️ Galeri</div>
          <h1 style={{ fontFamily:"var(--font-sora,sans-serif)", fontSize:"clamp(1.8rem,4vw,2.6rem)", fontWeight:800, color:"#fff", marginBottom:12 }}>Galeri Kampus FTIK</h1>
          <p style={{ color:"#93c5fd", maxWidth:500, margin:"0 auto", lineHeight:1.7 }}>Kumpulan momen berharga kegiatan, prestasi, dan kehidupan kampus FTIK UNISMU.</p>
        </div>
        <div style={{ maxWidth:1300, margin:"0 auto", padding:"36px 24px 80px" }}>
          <Suspense fallback={<div style={{ textAlign:"center", padding:60, color:"#6b7fa8" }}>⏳ Memuat...</div>}>
            <GaleriContent />
          </Suspense>
        </div>
      </main>
      <Footer />
    </>
  );
}
