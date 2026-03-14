import type { Metadata } from "next";
import Navbar from "../../components/Navbar";
import Footer from "../../components/Footer";
import Topbar from "../../components/Topbar";

export const metadata: Metadata = { title: "Struktur Organisasi", description: "Struktur Organisasi Fakultas Teknik dan Ilmu Komputer UNISMU." };

const PIMPINAN = [
  { jabatan:"Dekan", nama:"Prof. Dr. H. Ahmad Fauzi, M.T.", icon:"👨‍💼", color:"#2563eb" },
  { jabatan:"Wakil Dekan I (Akademik)", nama:"Dr. Ir. Bambang Suharto, M.T.", icon:"👨‍🏫", color:"#1b4590" },
  { jabatan:"Wakil Dekan II (Keuangan & SDM)", nama:"Dr. Rina Marlina, M.M.", icon:"👩‍💼", color:"#0369a1" },
  { jabatan:"Wakil Dekan III (Kemahasiswaan)", nama:"Dr. Asep Kurniawan, M.Pd.", icon:"👨‍🎓", color:"#166534" },
];
const PRODI = [
  { jabatan:"Ketua Prodi Teknik Mesin", nama:"Dr. Hendra Gunawan, M.T.", icon:"⚙️", color:"#1b4590" },
  { jabatan:"Ketua Prodi Teknik Elektro", nama:"Dr. Siti Rahayu, M.T.", icon:"⚡", color:"#0369a1" },
  { jabatan:"Ketua Prodi Sistem Informasi", nama:"Dr. Budi Santoso, M.Kom.", icon:"💻", color:"#2563eb" },
];
const UNIT = [
  { jabatan:"Kepala Bagian Tata Usaha", nama:"Drs. Ahmad Rifai, M.M.", icon:"📋" },
  { jabatan:"Kepala Lab. Komputer", nama:"M. Faisal, S.Kom., M.T.", icon:"🖥️" },
  { jabatan:"Kepala Lab. Teknik", nama:"Ir. Suherman, M.T.", icon:"⚗️" },
  { jabatan:"Koordinator Kemahasiswaan", nama:"Dra. Yuli Hastuti, M.Pd.", icon:"🎓" },
  { jabatan:"Koordinator Penelitian & PKM", nama:"Dr. Nurul Hidayah, M.Si.", icon:"🔬" },
  { jabatan:"Koordinator Perpustakaan", nama:"Leni Marlina, S.IP.", icon:"📚" },
];

export default function StrukturPage() {
  return (
    <>
      <Topbar />
      <Navbar />
      <main style={{ background:"#f4f7fc" }}>
        <div style={{ background:"linear-gradient(135deg,#08112a,#163360)", padding:"56px 24px 48px", textAlign:"center" }}>
          <div style={{ display:"inline-flex", alignItems:"center", gap:8, background:"rgba(37,99,235,.2)", border:"1px solid rgba(37,99,235,.4)", borderRadius:50, padding:"6px 18px", fontSize:".77rem", fontWeight:700, color:"#93c5fd", marginBottom:16 }}>🏛️ Profil Fakultas</div>
          <h1 style={{ fontFamily:"var(--font-sora,sans-serif)", fontSize:"clamp(1.8rem,4vw,2.6rem)", fontWeight:800, color:"#fff", marginBottom:10 }}>Struktur Organisasi</h1>
          <p style={{ color:"#93c5fd", maxWidth:500, margin:"0 auto", lineHeight:1.7 }}>Kepemimpinan dan tata kelola Fakultas Teknik dan Ilmu Komputer UNISMU.</p>
        </div>

        <div style={{ maxWidth:1100, margin:"0 auto", padding:"48px 24px 80px", display:"flex", flexDirection:"column", gap:40 }}>
          {/* Pimpinan Fakultas */}
          <section>
            <div style={{ display:"flex", alignItems:"center", gap:12, marginBottom:24 }}>
              <div style={{ width:4, height:28, background:"linear-gradient(180deg,#2563eb,#f59e0b)", borderRadius:4 }} />
              <h2 style={{ fontFamily:"var(--font-sora,sans-serif)", fontSize:"1.2rem", fontWeight:800, color:"#08112a" }}>Pimpinan Fakultas</h2>
            </div>
            <div style={{ display:"grid", gridTemplateColumns:"repeat(2,1fr)", gap:20 }}>
              {PIMPINAN.map((p, i) => (
                <div key={p.nama} style={{ background:"#fff", borderRadius:18, padding:"24px 28px", border:"1px solid #e8edf8", boxShadow:"0 2px 12px rgba(10,22,40,.05)", display:"flex", gap:18, alignItems:"center", borderLeft: i===0 ? `4px solid ${p.color}` : "1px solid #e8edf8" }}>
                  <div style={{ width:56, height:56, borderRadius:16, background:`linear-gradient(135deg,${p.color},#08112a)`, display:"flex", alignItems:"center", justifyContent:"center", fontSize:"1.6rem", flexShrink:0 }}>{p.icon}</div>
                  <div>
                    <div style={{ fontSize:".72rem", fontWeight:700, color:p.color, textTransform:"uppercase", letterSpacing:1, marginBottom:4 }}>{p.jabatan}</div>
                    <div style={{ fontFamily:"var(--font-sora,sans-serif)", fontWeight:800, color:"#08112a", fontSize:".95rem" }}>{p.nama}</div>
                  </div>
                </div>
              ))}
            </div>
          </section>

          {/* Ketua Program Studi */}
          <section>
            <div style={{ display:"flex", alignItems:"center", gap:12, marginBottom:24 }}>
              <div style={{ width:4, height:28, background:"linear-gradient(180deg,#f59e0b,#2563eb)", borderRadius:4 }} />
              <h2 style={{ fontFamily:"var(--font-sora,sans-serif)", fontSize:"1.2rem", fontWeight:800, color:"#08112a" }}>Ketua Program Studi</h2>
            </div>
            <div style={{ display:"grid", gridTemplateColumns:"repeat(3,1fr)", gap:20 }}>
              {PRODI.map(p => (
                <div key={p.nama} style={{ background:"#fff", borderRadius:18, padding:"24px", border:"1px solid #e8edf8", boxShadow:"0 2px 12px rgba(10,22,40,.05)", textAlign:"center" }}>
                  <div style={{ width:60, height:60, borderRadius:"50%", background:`linear-gradient(135deg,${p.color},#08112a)`, display:"flex", alignItems:"center", justifyContent:"center", fontSize:"1.8rem", margin:"0 auto 14px" }}>{p.icon}</div>
                  <div style={{ fontSize:".7rem", fontWeight:700, color:p.color, textTransform:"uppercase", letterSpacing:1, marginBottom:6 }}>{p.jabatan}</div>
                  <div style={{ fontFamily:"var(--font-sora,sans-serif)", fontWeight:800, color:"#08112a", fontSize:".88rem" }}>{p.nama}</div>
                </div>
              ))}
            </div>
          </section>

          {/* Unit & Koordinator */}
          <section>
            <div style={{ display:"flex", alignItems:"center", gap:12, marginBottom:24 }}>
              <div style={{ width:4, height:28, background:"linear-gradient(180deg,#166534,#2563eb)", borderRadius:4 }} />
              <h2 style={{ fontFamily:"var(--font-sora,sans-serif)", fontSize:"1.2rem", fontWeight:800, color:"#08112a" }}>Unit &amp; Koordinator</h2>
            </div>
            <div style={{ display:"grid", gridTemplateColumns:"repeat(3,1fr)", gap:16 }}>
              {UNIT.map(u => (
                <div key={u.nama} style={{ background:"#fff", borderRadius:14, padding:"18px 20px", border:"1px solid #e8edf8", boxShadow:"0 2px 8px rgba(10,22,40,.04)", display:"flex", gap:12, alignItems:"flex-start" }}>
                  <div style={{ fontSize:"1.6rem", flexShrink:0 }}>{u.icon}</div>
                  <div>
                    <div style={{ fontSize:".7rem", fontWeight:700, color:"#6b7fa8", textTransform:"uppercase", marginBottom:4 }}>{u.jabatan}</div>
                    <div style={{ fontWeight:700, color:"#08112a", fontSize:".83rem" }}>{u.nama}</div>
                  </div>
                </div>
              ))}
            </div>
          </section>

          {/* Download Bagan */}
          <div style={{ background:"linear-gradient(135deg,#08112a,#1b4590)", borderRadius:20, padding:"28px 36px", display:"flex", alignItems:"center", justifyContent:"space-between", flexWrap:"wrap", gap:20 }}>
            <div>
              <h3 style={{ fontFamily:"var(--font-sora,sans-serif)", fontSize:"1.1rem", fontWeight:800, color:"#fff", marginBottom:6 }}>Unduh Bagan Struktur Organisasi</h3>
              <p style={{ fontSize:".82rem", color:"rgba(255,255,255,.7)" }}>Tersedia dalam format PDF untuk keperluan resmi dan dokumentasi.</p>
            </div>
            <button style={{ padding:"12px 24px", borderRadius:12, background:"#f59e0b", color:"#08112a", border:"none", fontWeight:800, fontSize:".88rem", fontFamily:"inherit", cursor:"pointer", display:"flex", alignItems:"center", gap:8 }}>
              📥 Unduh PDF
            </button>
          </div>
        </div>
      </main>
      <Footer />
    </>
  );
}
