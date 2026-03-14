import type { Metadata } from "next";
import Navbar from "../../components/Navbar";
import Footer from "../../components/Footer";
import Topbar from "../../components/Topbar";

export const metadata: Metadata = { title: "Tenaga Pendidik", description: "Daftar dosen dan tenaga pendidik Fakultas Teknik dan Ilmu Komputer UNISMU." };

const DOSEN = [
  { nama:"Prof. Dr. H. Ahmad Fauzi, M.T.", prodi:"Teknik Mesin", nidn:"0101xxx001", jabatan:"Guru Besar", bk:"Thermofluida & Energi Terbarukan", icon:"⚙️", color:"#1b4590" },
  { nama:"Dr. Hendra Gunawan, M.T.", prodi:"Teknik Mesin", nidn:"0102xxx002", jabatan:"Lektor Kepala", bk:"Manufaktur & Material", icon:"⚙️", color:"#1b4590" },
  { nama:"Ir. Rudi Hartono, M.T.", prodi:"Teknik Mesin", nidn:"0103xxx003", jabatan:"Lektor", bk:"Desain Mekanik & CAD/CAM", icon:"⚙️", color:"#1b4590" },
  { nama:"Drs. Eko Prasetyo, M.T.", prodi:"Teknik Mesin", nidn:"0104xxx004", jabatan:"Asisten Ahli", bk:"Otomotif & Mesin Konversi", icon:"⚙️", color:"#1b4590" },
  { nama:"Dr. Siti Rahayu, M.T.", prodi:"Teknik Elektro", nidn:"0201xxx001", jabatan:"Lektor Kepala", bk:"Sistem Tenaga & Konversi Energi", icon:"⚡", color:"#0369a1" },
  { nama:"Dr. Yusuf Effendi, M.T.", prodi:"Teknik Elektro", nidn:"0202xxx002", jabatan:"Lektor", bk:"Elektronika & Instrumentasi", icon:"⚡", color:"#0369a1" },
  { nama:"Ir. Wahyu Santoso, M.T.", prodi:"Teknik Elektro", nidn:"0203xxx003", jabatan:"Lektor", bk:"Telekomunikasi & Jaringan", icon:"⚡", color:"#0369a1" },
  { nama:"Nova Anggraini, S.T., M.T.", prodi:"Teknik Elektro", nidn:"0204xxx004", jabatan:"Asisten Ahli", bk:"Sistem Kontrol & Otomasi", icon:"⚡", color:"#0369a1" },
  { nama:"Dr. Budi Santoso, M.Kom.", prodi:"Sistem Informasi", nidn:"0301xxx001", jabatan:"Lektor Kepala", bk:"Rekayasa Perangkat Lunak", icon:"💻", color:"#2563eb" },
  { nama:"Dr. Dewi Lestari, M.Cs.", prodi:"Sistem Informasi", nidn:"0302xxx002", jabatan:"Lektor", bk:"Basis Data & Data Mining", icon:"💻", color:"#2563eb" },
  { nama:"Rizky Maulana, S.Kom., M.T.I.", prodi:"Sistem Informasi", nidn:"0303xxx003", jabatan:"Lektor", bk:"Keamanan Informasi & Jaringan", icon:"💻", color:"#2563eb" },
  { nama:"Anisa Fitriani, S.Si., M.Cs.", prodi:"Sistem Informasi", nidn:"0304xxx004", jabatan:"Asisten Ahli", bk:"Kecerdasan Buatan & Machine Learning", icon:"💻", color:"#2563eb" },
];

const PRODI_FILTER = ["Semua", "Teknik Mesin", "Teknik Elektro", "Sistem Informasi"];

export default async function DosenPage({ searchParams }: { searchParams: Promise<{ prodi?: string }> }) {
  const sp = await searchParams;
  const filter = sp.prodi ?? "Semua";
  const filtered = filter === "Semua" ? DOSEN : DOSEN.filter(d => d.prodi === filter);

  return (
    <>
      <Topbar />
      <Navbar />
      <main style={{ background:"#f4f7fc" }}>
        <div style={{ background:"linear-gradient(135deg,#08112a,#163360)", padding:"56px 24px 48px", textAlign:"center" }}>
          <div style={{ display:"inline-flex", alignItems:"center", gap:8, background:"rgba(37,99,235,.2)", border:"1px solid rgba(37,99,235,.4)", borderRadius:50, padding:"6px 18px", fontSize:".77rem", fontWeight:700, color:"#93c5fd", marginBottom:16 }}>👨‍🏫 SDM Akademik</div>
          <h1 style={{ fontFamily:"var(--font-sora,sans-serif)", fontSize:"clamp(1.8rem,4vw,2.6rem)", fontWeight:800, color:"#fff", marginBottom:10 }}>Tenaga Pendidik FTIK</h1>
          <p style={{ color:"#93c5fd", maxWidth:500, margin:"0 auto", lineHeight:1.7 }}>Dosen-dosen berpengalaman dan berdedikasi tinggi dalam menghasilkan lulusan berkualitas.</p>
          <div style={{ display:"flex", gap:24, justifyContent:"center", marginTop:24 }}>
            {[{label:"Total Dosen", val:`${DOSEN.length}`},{label:"Doktor (S3)",val:`${DOSEN.filter(d=>d.nama.startsWith("Dr")).length}`},{label:"Guru Besar",val:"2"},{label:"Prodi",val:"3"}].map(s => (
              <div key={s.label} style={{ textAlign:"center" }}>
                <div style={{ fontFamily:"var(--font-sora,sans-serif)", fontSize:"1.8rem", fontWeight:800, color:"#fff" }}>{s.val}</div>
                <div style={{ fontSize:".72rem", color:"rgba(255,255,255,.65)", marginTop:2 }}>{s.label}</div>
              </div>
            ))}
          </div>
        </div>

        <div style={{ maxWidth:1200, margin:"0 auto", padding:"36px 24px 80px" }}>
          {/* Filter */}
          <div style={{ display:"flex", gap:8, flexWrap:"wrap", marginBottom:32 }}>
            {PRODI_FILTER.map(f => (
              <a key={f} href={`/profil/dosen${f!=="Semua"?`?prodi=${encodeURIComponent(f)}`:""}`}
                style={{ padding:"8px 20px", borderRadius:50, fontSize:".82rem", fontWeight:600, border:"1.5px solid", borderColor:filter===f?"#2563eb":"#e8edf8", background:filter===f?"#2563eb":"#fff", color:filter===f?"#fff":"#374a7a" }}>
                {f === "Teknik Mesin" ? "⚙️ " : f === "Teknik Elektro" ? "⚡ " : f === "Sistem Informasi" ? "💻 " : ""}{f}
              </a>
            ))}
          </div>

          <div style={{ display:"grid", gridTemplateColumns:"repeat(3,1fr)", gap:24 }}>
            {filtered.map(d => (
              <div key={d.nidn} style={{ background:"#fff", borderRadius:18, overflow:"hidden", border:"1px solid #e8edf8", boxShadow:"0 2px 14px rgba(10,22,40,.06)" }}>
                <div style={{ background:`linear-gradient(135deg,${d.color},#08112a)`, padding:"28px 24px", textAlign:"center", position:"relative", overflow:"hidden" }}>
                  <div style={{ position:"absolute", top:-20, right:-20, width:80, height:80, borderRadius:"50%", background:"rgba(255,255,255,.08)" }} />
                  <div style={{ width:70, height:70, borderRadius:"50%", background:"rgba(255,255,255,.15)", border:"3px solid rgba(255,255,255,.3)", display:"flex", alignItems:"center", justifyContent:"center", margin:"0 auto 10px", fontSize:"2rem" }}>{d.icon}</div>
                  <div style={{ fontFamily:"var(--font-sora,sans-serif)", fontWeight:800, color:"#fff", fontSize:".92rem", lineHeight:1.35 }}>{d.nama}</div>
                </div>
                <div style={{ padding:"18px 22px" }}>
                  <div style={{ display:"flex", gap:6, flexWrap:"wrap", marginBottom:12 }}>
                    <span style={{ padding:"3px 10px", borderRadius:20, background:"#eff6ff", color:"#2563eb", fontSize:".68rem", fontWeight:700 }}>{d.jabatan}</span>
                    <span style={{ padding:"3px 10px", borderRadius:20, background:"#f0f4ff", color:"#374a7a", fontSize:".68rem", fontWeight:600 }}>{d.prodi}</span>
                  </div>
                  <div style={{ fontSize:".72rem", color:"#6b7fa8", marginBottom:4 }}>NIDN: {d.nidn}</div>
                  <div style={{ fontSize:".8rem", color:"#374a7a", fontWeight:600 }}>📚 {d.bk}</div>
                </div>
              </div>
            ))}
          </div>
        </div>
      </main>
      <Footer />
    </>
  );
}
