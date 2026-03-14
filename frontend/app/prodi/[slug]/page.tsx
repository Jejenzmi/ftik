import type { Metadata } from "next";
import { notFound } from "next/navigation";
import Navbar from "../../components/Navbar";
import Footer from "../../components/Footer";
import Topbar from "../../components/Topbar";

const API = process.env.NEXT_PUBLIC_API_URL || "http://localhost:5000/api";
const UPLOAD = process.env.NEXT_PUBLIC_UPLOAD_URL || "http://localhost:5000";

async function getProdi(slug: string) {
  try {
    const res = await fetch(`${API}/study-programs/${slug}`, { next: { revalidate: 3600 } });
    if (!res.ok) return null;
    const d = await res.json();
    return d.success ? d.data : null;
  } catch { return null; }
}

export async function generateMetadata({ params }: { params: Promise<{ slug: string }> }): Promise<Metadata> {
  const { slug } = await params;
  const p = await getProdi(slug);
  if (!p) return { title: "Program Studi Tidak Ditemukan" };
  return {
    title: p.name,
    description: p.description?.slice(0, 160) ?? p.name,
  };
}

export default async function ProdiDetailPage({ params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params;
  const p = await getProdi(slug);
  if (!p) notFound();

  const color = p.color ?? "#2563eb";
  const accColor: Record<string,{bg:string;text:string}> = {
    A:{bg:"#dcfce7",text:"#166534"}, B:{bg:"#fef9c3",text:"#854d0e"}, C:{bg:"#fee2e2",text:"#991b1b"}
  };
  const ac = accColor[p.accreditation] ?? { bg:"#f0f4ff", text:"#374a7a" };

  const banner = p.banner ? (p.banner.startsWith("http") ? p.banner : `${UPLOAD}${p.banner}`) : null;

  return (
    <>
      <Topbar />
      <Navbar />
      <main>
        {/* Hero banner */}
        <div style={{ background: `linear-gradient(135deg, ${color}cc, #08112a)`, padding: "64px 24px 56px", position: "relative", overflow: "hidden" }}>
          {banner && <img src={banner} alt="" style={{ position:"absolute", inset:0, width:"100%", height:"100%", objectFit:"cover", opacity:.15 }} />}
          <div style={{ maxWidth: 1100, margin: "0 auto", position: "relative", zIndex: 1, display: "grid", gridTemplateColumns: "1fr auto", gap: 40, alignItems: "center" }}>
            <div>
              <a href="/" style={{ fontSize:".75rem", color:"rgba(255,255,255,.6)", display:"inline-flex", gap:6, marginBottom:20 }}>← Beranda › Program Studi</a>
              <div style={{ fontSize: "4rem", marginBottom: 12 }}>{p.icon ?? "🎓"}</div>
              <h1 style={{ fontFamily:"var(--font-sora,sans-serif)", fontSize:"clamp(1.8rem,4vw,2.8rem)", fontWeight:800, color:"#fff", marginBottom:10 }}>{p.name}</h1>
              <p style={{ color:"rgba(255,255,255,.75)", fontSize:".95rem", marginBottom:20 }}>{p.nameEn}</p>
              <div style={{ display:"flex", gap:10, flexWrap:"wrap" }}>
                <span style={{ padding:"6px 16px", borderRadius:20, background:ac.bg, color:ac.text, fontSize:".8rem", fontWeight:700 }}>Akreditasi {p.accreditation}</span>
                <span style={{ padding:"6px 16px", borderRadius:20, background:"rgba(255,255,255,.15)", color:"#fff", fontSize:".8rem", fontWeight:600 }}>Jenjang {p.level}</span>
                <span style={{ padding:"6px 16px", borderRadius:20, background:"rgba(255,255,255,.15)", color:"#fff", fontSize:".8rem", fontWeight:600 }}>👥 {p.studentCount} Mahasiswa</span>
              </div>
            </div>
            <div style={{ background:"rgba(255,255,255,.08)", borderRadius:20, padding:"28px 32px", textAlign:"center", border:"1px solid rgba(255,255,255,.15)", minWidth:220 }}>
              <div style={{ width:64, height:64, borderRadius:"50%", background:color, display:"flex", alignItems:"center", justifyContent:"center", color:"#fff", fontWeight:800, fontSize:"1.3rem", margin:"0 auto 12px" }}>{p.headName?.charAt(0)??""}</div>
              <div style={{ fontSize:".68rem", color:"rgba(255,255,255,.6)", fontWeight:600, textTransform:"uppercase", marginBottom:4 }}>Ketua Program Studi</div>
              <div style={{ fontSize:".9rem", fontWeight:700, color:"#fff" }}>{p.headName ?? "-"}</div>
              {p.headTitle && <div style={{ fontSize:".75rem", color:"rgba(255,255,255,.65)", marginTop:4 }}>{p.headTitle}</div>}
            </div>
          </div>
        </div>

        <div style={{ maxWidth:1100, margin:"0 auto", padding:"48px 24px 80px", display:"grid", gridTemplateColumns:"2fr 1fr", gap:40, alignItems:"start" }}>
          {/* Main content */}
          <div style={{ display:"flex", flexDirection:"column", gap:32 }}>
            {/* Deskripsi */}
            <section style={{ background:"#fff", borderRadius:20, padding:"32px 36px", border:"1px solid #e8edf8", boxShadow:"0 2px 16px rgba(10,22,40,.05)" }}>
              <h2 style={{ fontFamily:"var(--font-sora,sans-serif)", fontSize:"1.15rem", fontWeight:800, color:"#08112a", marginBottom:16, display:"flex", alignItems:"center", gap:10 }}>
                <span style={{ width:32, height:32, borderRadius:8, background:color, display:"flex", alignItems:"center", justifyContent:"center", color:"#fff", fontSize:"1rem" }}>📋</span> Tentang Program Studi
              </h2>
              <p style={{ color:"#374a7a", lineHeight:1.85, fontSize:".92rem" }}>{p.description ?? "Deskripsi program studi belum tersedia."}</p>
            </section>

            {/* Visi Misi */}
            {(p.vision || p.mission) && (
              <section style={{ background:"#fff", borderRadius:20, padding:"32px 36px", border:"1px solid #e8edf8", boxShadow:"0 2px 16px rgba(10,22,40,.05)" }}>
                <h2 style={{ fontFamily:"var(--font-sora,sans-serif)", fontSize:"1.15rem", fontWeight:800, color:"#08112a", marginBottom:20, display:"flex", alignItems:"center", gap:10 }}>
                  <span style={{ width:32, height:32, borderRadius:8, background:color, display:"flex", alignItems:"center", justifyContent:"center", color:"#fff", fontSize:"1rem" }}>🎯</span> Visi &amp; Misi
                </h2>
                {p.vision && (
                  <div style={{ marginBottom:20 }}>
                    <div style={{ fontSize:".8rem", fontWeight:700, color:color, textTransform:"uppercase", letterSpacing:1, marginBottom:8 }}>Visi</div>
                    <p style={{ color:"#374a7a", lineHeight:1.75, fontSize:".9rem", padding:"14px 18px", background:"#f8faff", borderRadius:10, borderLeft:`4px solid ${color}` }}>{p.vision}</p>
                  </div>
                )}
                {p.mission && (
                  <div>
                    <div style={{ fontSize:".8rem", fontWeight:700, color:color, textTransform:"uppercase", letterSpacing:1, marginBottom:8 }}>Misi</div>
                    <div style={{ color:"#374a7a", lineHeight:1.75, fontSize:".9rem" }}
                      dangerouslySetInnerHTML={{ __html: p.mission.replace(/\n/g,"<br>") }} />
                  </div>
                )}
              </section>
            )}

            {/* Kurikulum / Kompetensi */}
            {p.curriculum && (
              <section style={{ background:"#fff", borderRadius:20, padding:"32px 36px", border:"1px solid #e8edf8", boxShadow:"0 2px 16px rgba(10,22,40,.05)" }}>
                <h2 style={{ fontFamily:"var(--font-sora,sans-serif)", fontSize:"1.15rem", fontWeight:800, color:"#08112a", marginBottom:16, display:"flex", alignItems:"center", gap:10 }}>
                  <span style={{ width:32, height:32, borderRadius:8, background:color, display:"flex", alignItems:"center", justifyContent:"center", color:"#fff", fontSize:"1rem" }}>📚</span> Kurikulum &amp; Kompetensi
                </h2>
                <div style={{ color:"#374a7a", lineHeight:1.85, fontSize:".9rem" }}
                  dangerouslySetInnerHTML={{ __html: p.curriculum }} />
              </section>
            )}
          </div>

          {/* Sidebar */}
          <div style={{ display:"flex", flexDirection:"column", gap:20 }}>
            {/* Info box */}
            <div style={{ background:"#fff", borderRadius:20, border:"1px solid #e8edf8", overflow:"hidden", boxShadow:"0 2px 16px rgba(10,22,40,.05)" }}>
              <div style={{ background:color, padding:"16px 24px" }}>
                <div style={{ fontSize:".75rem", fontWeight:700, color:"rgba(255,255,255,.8)", textTransform:"uppercase" }}>Informasi Program</div>
              </div>
              <div style={{ padding:"20px 24px", display:"flex", flexDirection:"column", gap:14 }}>
                {[
                  ["🎓 Jenjang", p.level ?? "S1"],
                  ["🏆 Akreditasi", `BAN-PT: ${p.accreditation}`],
                  ["👥 Mahasiswa", `${p.studentCount} orang`],
                  ["⏰ Durasi", "4 Tahun (8 Semester)"],
                  ["📍 Kampus", "FTIK UNISMU Purwakarta"],
                ].map(([label, value]) => (
                  <div key={label as string} style={{ display:"flex", justifyContent:"space-between", alignItems:"flex-start", fontSize:".82rem", paddingBottom:12, borderBottom:"1px solid #f0f4ff" }}>
                    <span style={{ color:"#6b7fa8" }}>{label}</span>
                    <span style={{ fontWeight:700, color:"#08112a", textAlign:"right", maxWidth:160 }}>{value}</span>
                  </div>
                ))}
              </div>
            </div>

            {/* PMB CTA */}
            <div style={{ background:`linear-gradient(135deg, ${color}, #08112a)`, borderRadius:20, padding:"28px 24px", color:"#fff", textAlign:"center" }}>
              <div style={{ fontSize:"2.5rem", marginBottom:10 }}>{p.icon ?? "🎓"}</div>
              <h3 style={{ fontFamily:"var(--font-sora,sans-serif)", fontSize:"1.05rem", fontWeight:800, marginBottom:8 }}>Daftar di {p.name}</h3>
              <p style={{ fontSize:".8rem", opacity:.75, marginBottom:18, lineHeight:1.6 }}>Wujudkan impianmu bergabung bersama kami.</p>
              <a href="/pmb" style={{ display:"block", padding:"12px", borderRadius:10, background:"#f59e0b", color:"#08112a", fontWeight:800, fontSize:".88rem" }}>Daftar PMB Sekarang</a>
              <a href="/kontak" style={{ display:"block", marginTop:10, padding:"10px", borderRadius:10, border:"1px solid rgba(255,255,255,.3)", color:"#fff", fontWeight:600, fontSize:".8rem" }}>Hubungi Kami</a>
            </div>

            {/* All prodi */}
            <div style={{ background:"#fff", borderRadius:16, border:"1px solid #e8edf8", padding:"20px 24px", boxShadow:"0 2px 16px rgba(10,22,40,.05)" }}>
              <div style={{ fontSize:".8rem", fontWeight:700, color:"#374a7a", textTransform:"uppercase", letterSpacing:1, marginBottom:14 }}>Program Studi Lainnya</div>
              {[
                { name:"Teknik Mesin", slug:"teknik-mesin", icon:"⚙️" },
                { name:"Teknik Elektro", slug:"teknik-elektro", icon:"⚡" },
                { name:"Sistem Informasi", slug:"sistem-informasi", icon:"💻" },
              ].filter(pr => pr.slug !== slug).map(pr => (
                <a key={pr.slug} href={`/prodi/${pr.slug}`}
                  style={{ display:"flex", alignItems:"center", gap:10, padding:"10px 0", borderBottom:"1px solid #f0f4ff", textDecoration:"none", color:"#374a7a", fontSize:".85rem", fontWeight:600 }}>
                  <span style={{ fontSize:"1.2rem" }}>{pr.icon}</span> {pr.name}
                  <span style={{ marginLeft:"auto", color:"#2563eb" }}>→</span>
                </a>
              ))}
            </div>
          </div>
        </div>
      </main>
      <Footer />
    </>
  );
}
