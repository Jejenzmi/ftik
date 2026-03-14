import type { Metadata } from "next";
import Navbar from "../components/Navbar";
import Footer from "../components/Footer";
import Topbar from "../components/Topbar";

export const metadata: Metadata = {
  title: "Pengumuman",
  description: "Pengumuman terkini dari Fakultas Teknik dan Ilmu Komputer UNISMU.",
};

const API = process.env.NEXT_PUBLIC_API_URL || "http://localhost:5000/api";

interface Ann {
  id: number; title: string; content: string; category: string;
  priority: string; createdAt: string; endDate?: string; startDate?: string; attachmentUrl?: string;
}

const priColor: Record<string,{bg:string;text:string;icon:string;label:string}> = {
  HIGH:   { bg:"#fee2e2", text:"#991b1b", icon:"❗", label:"Penting" },
  NORMAL: { bg:"#eff6ff", text:"#1e40af", icon:"ℹ️", label:"Informasi" },
  LOW:    { bg:"#f0fdf4", text:"#166534", icon:"✅", label:"Umum" },
};

async function fetchAnnouncements(page = 1, priority = "", category = "") {
  try {
    const qs = new URLSearchParams({ status: "ACTIVE", limit: "10", page: String(page) });
    if (priority) qs.set("priority", priority);
    if (category) qs.set("category", category);
    const res = await fetch(`${API}/announcements?${qs}`, { next: { revalidate: 60 } });
    if (!res.ok) return { items: [], pagination: { total: 0, totalPages: 0 } };
    const d = await res.json();
    return d.data;
  } catch { return { items: [], pagination: { total: 0, totalPages: 0 } }; }
}

export default async function PengumumanPage({
  searchParams,
}: {
  searchParams: Promise<{ page?: string; priority?: string; category?: string }>;
}) {
  const sp = await searchParams;
  const page = parseInt(sp.page ?? "1");
  const priority = sp.priority ?? "";
  const category = sp.category ?? "";
  const { items, pagination } = await fetchAnnouncements(page, priority, category);

  return (
    <>
      <Topbar />
      <Navbar />
      <main>
        <div style={{ background:"linear-gradient(135deg,#f59e0b,#d97706)", padding:"52px 24px 44px", textAlign:"center" }}>
          <div style={{ display:"inline-flex", alignItems:"center", gap:8, background:"rgba(255,255,255,.2)", borderRadius:50, padding:"6px 18px", fontSize:".77rem", fontWeight:700, color:"#fff", marginBottom:16 }}>📣 Pengumuman Resmi</div>
          <h1 style={{ fontFamily:"var(--font-sora,sans-serif)", fontSize:"clamp(1.8rem,4vw,2.5rem)", fontWeight:800, color:"#fff", marginBottom:10 }}>Pengumuman FTIK UNISMU</h1>
          <p style={{ color:"rgba(255,255,255,.85)", maxWidth:500, margin:"0 auto", lineHeight:1.7 }}>Informasi resmi mengenai kegiatan akademik, beasiswa, dan kegiatan kampus.</p>
        </div>

        <div style={{ maxWidth:900, margin:"0 auto", padding:"36px 24px 80px" }}>
          {/* Filters */}
          <div style={{ display:"flex", gap:8, flexWrap:"wrap", marginBottom:28 }}>
            <span style={{ fontSize:".8rem", color:"#6b7fa8", fontWeight:600, alignSelf:"center", marginRight:4 }}>Filter:</span>
            {[{label:"Semua",value:""},{label:"🔴 Penting",value:"HIGH"},{label:"🔵 Informasi",value:"NORMAL"},{label:"🟢 Umum",value:"LOW"}].map(f => (
              <a key={f.value} href={`/pengumuman?priority=${f.value}`}
                style={{ padding:"6px 14px", borderRadius:20, fontSize:".78rem", fontWeight:600, border:"1.5px solid", borderColor:priority===f.value?"#2563eb":"#e8edf8", background:priority===f.value?"#2563eb":"#fff", color:priority===f.value?"#fff":"#374a7a", cursor:"pointer" }}>
                {f.label}
              </a>
            ))}
          </div>

          {items.length === 0 ? (
            <div style={{ textAlign:"center", padding:"60px", color:"#6b7fa8" }}>
              <div style={{ fontSize:"3rem", marginBottom:12 }}>📭</div>
              <p>Belum ada pengumuman aktif saat ini.</p>
            </div>
          ) : (
            <div style={{ display:"flex", flexDirection:"column", gap:16 }}>
              {(items as Ann[]).map(ann => {
                const p = priColor[ann.priority] ?? priColor.NORMAL;
                return (
                  <div key={ann.id} style={{ background:"#fff", borderRadius:16, padding:"22px 26px", border:"1px solid #e8edf8", boxShadow:"0 2px 12px rgba(10,22,40,.05)", display:"flex", gap:18, alignItems:"flex-start" }}>
                    <div style={{ width:46, height:46, borderRadius:12, background:p.bg, display:"flex", alignItems:"center", justifyContent:"center", fontSize:"1.3rem", flexShrink:0 }}>{p.icon}</div>
                    <div style={{ flex:1 }}>
                      <div style={{ display:"flex", gap:8, marginBottom:8, flexWrap:"wrap" }}>
                        <span style={{ padding:"3px 10px", borderRadius:6, background:p.bg, color:p.text, fontSize:".68rem", fontWeight:700 }}>{p.label}</span>
                        <span style={{ padding:"3px 10px", borderRadius:6, background:"#f0f4ff", color:"#374a7a", fontSize:".68rem", fontWeight:600 }}>{ann.category}</span>
                      </div>
                      <h3 style={{ fontFamily:"var(--font-sora,sans-serif)", fontSize:"1rem", fontWeight:800, color:"#08112a", marginBottom:8 }}>{ann.title}</h3>
                      <p style={{ fontSize:".85rem", color:"#374a7a", lineHeight:1.7, marginBottom:10 }}>{ann.content}</p>
                      <div style={{ display:"flex", justifyContent:"space-between", alignItems:"center", flexWrap:"wrap", gap:8 }}>
                        <div style={{ fontSize:".72rem", color:"#6b7fa8", display:"flex", gap:14 }}>
                          <span>📅 {new Date(ann.createdAt).toLocaleDateString("id-ID",{day:"numeric",month:"long",year:"numeric"})}</span>
                          {ann.endDate && <span>⏰ Berakhir: {new Date(ann.endDate).toLocaleDateString("id-ID")}</span>}
                        </div>
                        {ann.attachmentUrl && (
                          <a href={ann.attachmentUrl} target="_blank" rel="noopener noreferrer"
                            style={{ padding:"6px 14px", borderRadius:8, background:"#f0f4ff", color:"#2563eb", fontSize:".75rem", fontWeight:700, border:"1px solid #dbeafe" }}>
                            📎 Unduh Lampiran
                          </a>
                        )}
                      </div>
                    </div>
                  </div>
                );
              })}
            </div>
          )}

          {pagination && pagination.totalPages > 1 && (
            <div style={{ display:"flex", justifyContent:"center", gap:6, marginTop:36 }}>
              {Array.from({ length: pagination.totalPages }, (_, i) => i + 1).map(pg => (
                <a key={pg} href={`/pengumuman?page=${pg}${priority?`&priority=${priority}`:""}`}
                  style={{ width:38, height:38, display:"flex", alignItems:"center", justifyContent:"center", borderRadius:8, border:"1.5px solid", borderColor:pg===page?"#2563eb":"#e8edf8", background:pg===page?"#2563eb":"#fff", color:pg===page?"#fff":"#374a7a", fontWeight:600, fontSize:".85rem" }}>
                  {pg}
                </a>
              ))}
            </div>
          )}
        </div>
      </main>
      <Footer />
    </>
  );
}
