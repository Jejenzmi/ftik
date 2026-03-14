import type { Metadata } from "next";
import Navbar from "../../components/Navbar";
import Footer from "../../components/Footer";
import Topbar from "../../components/Topbar";

export const metadata: Metadata = { title: "Visi & Misi", description: "Visi, Misi, dan Tujuan Fakultas Teknik dan Ilmu Komputer UNISMU." };

const visi = "Menjadi Fakultas Teknik dan Ilmu Komputer yang unggul, islami, dan berdaya saing global dalam pengembangan ilmu pengetahuan dan teknologi pada tahun 2035.";
const misi = [
  "Menyelenggarakan pendidikan tinggi teknik dan ilmu komputer yang berkualitas, berstandar nasional dan internasional berbasis nilai-nilai Islam.",
  "Mengembangkan penelitian inovatif di bidang teknik dan ilmu komputer yang memberikan kontribusi nyata bagi masyarakat dan bangsa.",
  "Menyelenggarakan pengabdian kepada masyarakat yang berbasis teknologi dan keilmuan untuk meningkatkan kualitas hidup masyarakat.",
  "Membangun kerjasama strategis dengan industri, perguruan tinggi, dan lembaga pemerintah di tingkat nasional maupun internasional.",
  "Mengembangkan tata kelola fakultas yang transparan, akuntabel, dan berorientasi pada mutu secara berkesinambungan.",
];
const tujuan = [
  "Menghasilkan lulusan yang memiliki kompetensi teknis tinggi, berakhlak mulia, dan berjiwa wirausaha.",
  "Menghasilkan karya penelitian dan publikasi ilmiah yang diakui secara nasional dan internasional.",
  "Mewujudkan program pengabdian masyarakat berbasis teknologi yang berdampak nyata.",
  "Membangun jaringan kerjasama yang luas dengan dunia industri dan institusi pendidikan.",
  "Mencapai akreditasi unggul pada seluruh program studi di FTIK UNISMU.",
];
const nilai = [
  { icon:"🕌", title:"Islami", desc:"Menjunjung tinggi nilai-nilai Islam dalam setiap aspek penyelenggaraan pendidikan dan kehidupan kampus." },
  { icon:"🏆", title:"Unggul", desc:"Berkomitmen mencapai keunggulan akademik, riset, dan pengabdian masyarakat secara berkelanjutan." },
  { icon:"🤝", title:"Integritas", desc:"Menjaga kejujuran, transparansi, dan akuntabilitas dalam setiap tindakan dan keputusan." },
  { icon:"💡", title:"Inovatif", desc:"Mendorong kreativitas dan inovasi dalam pembelajaran, penelitian, dan solusi bagi tantangan masyarakat." },
  { icon:"🌐", title:"Berdaya Saing", desc:"Mempersiapkan sivitas akademika untuk bersaing dan berkolaborasi di tingkat nasional dan global." },
  { icon:"❤️", title:"Peduli", desc:"Mengutamakan pelayanan kepada mahasiswa, masyarakat, dan lingkungan dengan penuh kepedulian." },
];

export default function VisiMisiPage() {
  return (
    <>
      <Topbar />
      <Navbar />
      <main>
        <div style={{ background:"linear-gradient(135deg,#08112a,#163360)", padding:"56px 24px 48px", textAlign:"center" }}>
          <div style={{ display:"inline-flex", alignItems:"center", gap:8, background:"rgba(37,99,235,.2)", border:"1px solid rgba(37,99,235,.4)", borderRadius:50, padding:"6px 18px", fontSize:".77rem", fontWeight:700, color:"#93c5fd", marginBottom:16 }}>🎯 Profil Fakultas</div>
          <h1 style={{ fontFamily:"var(--font-sora,sans-serif)", fontSize:"clamp(1.8rem,4vw,2.6rem)", fontWeight:800, color:"#fff", marginBottom:10 }}>Visi, Misi &amp; Tujuan</h1>
          <p style={{ color:"#93c5fd", maxWidth:500, margin:"0 auto", lineHeight:1.7 }}>Arah dan komitmen FTIK UNISMU dalam mencetak generasi unggul berbasis nilai-nilai Islam.</p>
        </div>

        <div style={{ maxWidth:1000, margin:"0 auto", padding:"48px 24px 80px", display:"flex", flexDirection:"column", gap:40 }}>
          {/* Visi */}
          <section style={{ background:"linear-gradient(135deg,#08112a,#163360)", borderRadius:24, padding:"40px 48px", color:"#fff", position:"relative", overflow:"hidden" }}>
            <div style={{ position:"absolute", top:-40, right:-40, width:200, height:200, borderRadius:"50%", background:"rgba(37,99,235,.15)" }} />
            <div style={{ fontSize:".75rem", fontWeight:700, color:"#93c5fd", textTransform:"uppercase", letterSpacing:2, marginBottom:12 }}>🔭 Visi Fakultas</div>
            <blockquote style={{ fontFamily:"var(--font-sora,sans-serif)", fontSize:"clamp(1rem,2.5vw,1.35rem)", fontWeight:700, lineHeight:1.65, color:"#fff", borderLeft:"4px solid #f59e0b", paddingLeft:24, margin:0 }}>{visi}</blockquote>
          </section>

          {/* Misi */}
          <section style={{ background:"#fff", borderRadius:24, padding:"40px 48px", border:"1px solid #e8edf8", boxShadow:"0 4px 24px rgba(10,22,40,.06)" }}>
            <div style={{ fontSize:".75rem", fontWeight:700, color:"#2563eb", textTransform:"uppercase", letterSpacing:2, marginBottom:18 }}>🚀 Misi Fakultas</div>
            <h2 style={{ fontFamily:"var(--font-sora,sans-serif)", fontSize:"1.4rem", fontWeight:800, color:"#08112a", marginBottom:28 }}>Lima Misi Strategis FTIK UNISMU</h2>
            <div style={{ display:"flex", flexDirection:"column", gap:16 }}>
              {misi.map((m, i) => (
                <div key={i} style={{ display:"flex", gap:16, alignItems:"flex-start", padding:"16px 20px", background:"#f8faff", borderRadius:12, border:"1px solid #e8edf8" }}>
                  <div style={{ width:36, height:36, borderRadius:10, background:"linear-gradient(135deg,#2563eb,#1b4590)", color:"#fff", display:"flex", alignItems:"center", justifyContent:"center", fontWeight:800, fontSize:"1rem", flexShrink:0, fontFamily:"var(--font-sora,sans-serif)" }}>{i+1}</div>
                  <p style={{ color:"#374a7a", lineHeight:1.75, fontSize:".9rem", margin:0 }}>{m}</p>
                </div>
              ))}
            </div>
          </section>

          {/* Tujuan */}
          <section style={{ background:"#fff", borderRadius:24, padding:"40px 48px", border:"1px solid #e8edf8", boxShadow:"0 4px 24px rgba(10,22,40,.06)" }}>
            <div style={{ fontSize:".75rem", fontWeight:700, color:"#f59e0b", textTransform:"uppercase", letterSpacing:2, marginBottom:18 }}>🎯 Tujuan Fakultas</div>
            <h2 style={{ fontFamily:"var(--font-sora,sans-serif)", fontSize:"1.4rem", fontWeight:800, color:"#08112a", marginBottom:28 }}>Tujuan yang Ingin Dicapai</h2>
            <div style={{ display:"grid", gridTemplateColumns:"1fr 1fr", gap:14 }}>
              {tujuan.map((t, i) => (
                <div key={i} style={{ padding:"16px 18px", background:"#f8faff", borderRadius:12, border:"1px solid #e8edf8", display:"flex", gap:12, alignItems:"flex-start" }}>
                  <span style={{ color:"#f59e0b", fontSize:"1.2rem", flexShrink:0 }}>✓</span>
                  <p style={{ color:"#374a7a", lineHeight:1.65, fontSize:".88rem", margin:0 }}>{t}</p>
                </div>
              ))}
            </div>
          </section>

          {/* Nilai */}
          <section>
            <div style={{ textAlign:"center", marginBottom:32 }}>
              <div style={{ fontSize:".75rem", fontWeight:700, color:"#2563eb", textTransform:"uppercase", letterSpacing:2, marginBottom:10 }}>💎 Nilai-Nilai Kami</div>
              <h2 style={{ fontFamily:"var(--font-sora,sans-serif)", fontSize:"1.4rem", fontWeight:800, color:"#08112a" }}>Nilai Inti FTIK UNISMU</h2>
            </div>
            <div style={{ display:"grid", gridTemplateColumns:"repeat(3,1fr)", gap:20 }}>
              {nilai.map(n => (
                <div key={n.title} style={{ background:"#fff", borderRadius:18, padding:"28px 24px", border:"1px solid #e8edf8", boxShadow:"0 2px 12px rgba(10,22,40,.05)", textAlign:"center" }}>
                  <div style={{ fontSize:"2.4rem", marginBottom:12 }}>{n.icon}</div>
                  <h3 style={{ fontFamily:"var(--font-sora,sans-serif)", fontWeight:800, color:"#08112a", marginBottom:8 }}>{n.title}</h3>
                  <p style={{ fontSize:".82rem", color:"#374a7a", lineHeight:1.7 }}>{n.desc}</p>
                </div>
              ))}
            </div>
          </section>
        </div>
      </main>
      <Footer />
    </>
  );
}
