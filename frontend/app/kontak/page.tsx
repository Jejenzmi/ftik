"use client";
import { useState, useEffect } from "react";
import { contactApi, settingsApi } from "../../lib/api";
import Navbar from "../components/Navbar";
import Footer from "../components/Footer";
import Topbar from "../components/Topbar";


type Status = "idle" | "loading" | "success" | "error";

export default function KontakPage() {
  const [settings, setSettings] = useState<Record<string,string>>({});
  const [form, setForm] = useState({ nama:"", email:"", phone:"", keperluan:"", pesan:"" });
  const [status, setStatus] = useState<Status>("idle");
  const [errorMsg, setErrorMsg] = useState("");

  useEffect(() => {
    settingsApi.get().then(res => {
      if (res.success && res.data) setSettings(Object.fromEntries((res.data as unknown as {key:string;value:string}[]).map(s=>[s.key,s.value])));
    }).catch(()=>{});
  }, []);

  const contacts = [
    { icon:"📍", label:"Alamat",    value: settings.site_address || "Jl. Raya Cipanas No. 1, Cianjur, Jawa Barat 43253", sub:"Gedung FTIK, Kampus UNISMU" },
    { icon:"📞", label:"Telepon",   value: settings.site_phone   || "(0264) 123-4567", sub:"Senin–Jumat, 08:00–16:00 WIB" },
    { icon:"✉️", label:"Email",     value: settings.site_email   || "ftik@unismu.ac.id", sub:"Respon dalam 1×24 jam kerja" },
    { icon:"💬", label:"WhatsApp",  value: settings.social_whatsapp ? `+${settings.social_whatsapp}` : "+62 812-xxxx-xxxx", sub:"Chat langsung dengan admin" },
  ];
  const socials = [
    { icon:"📸", label:"Instagram", url: settings.social_instagram || "#", handle: (settings.social_instagram || "").replace("https://instagram.com/","") || "@ftik.unismu" },
    { icon:"📘", label:"Facebook",  url: settings.social_facebook || "#", handle: (settings.social_facebook || "").replace("https://facebook.com/","") || "FTIK UNISMU" },
    { icon:"▶️", label:"YouTube",   url: settings.social_youtube || "#", handle: (settings.social_youtube || "").replace("https://youtube.com/","") || "FTIK UNISMU Official" },
  ];

  const handleSubmit = async () => {
    if (!form.nama.trim() || !form.email.trim() || !form.pesan.trim()) {
      setErrorMsg("Nama, email, dan pesan wajib diisi."); return;
    }
    setStatus("loading"); setErrorMsg("");
    try {
      const data = await contactApi.submit(form);
      if (data.success) {
        setStatus("success");
        setForm({ nama:"", email:"", phone:"", keperluan:"", pesan:"" });
        setTimeout(() => setStatus("idle"), 6000);
      } else {
        setErrorMsg(data.message || "Gagal mengirim pesan. Coba lagi.");
        setStatus("error");
      }
    } catch {
      setErrorMsg("Koneksi gagal. Periksa jaringan dan coba lagi.");
      setStatus("error");
    }
  };

  return (
    <>
      <Topbar />
      <Navbar />
      <main>
        {/* Header */}
        <div style={{ background:"linear-gradient(135deg,#08112a,#1b4590)", padding:"56px 24px 48px", textAlign:"center" }}>
          <div style={{ display:"inline-flex", alignItems:"center", gap:8, background:"rgba(37,99,235,.2)", border:"1px solid rgba(37,99,235,.4)", borderRadius:50, padding:"6px 18px", fontSize:".77rem", fontWeight:700, color:"#93c5fd", marginBottom:16 }}>📬 Hubungi Kami</div>
          <h1 style={{ fontFamily:"var(--font-sora,sans-serif)", fontSize:"clamp(1.8rem,4vw,2.6rem)", fontWeight:800, color:"#fff", marginBottom:12 }}>Kontak FTIK UNISMU</h1>
          <p style={{ color:"#93c5fd", maxWidth:480, margin:"0 auto", lineHeight:1.7 }}>Kami siap membantu pertanyaan seputar akademik, PMB, dan informasi kampus lainnya.</p>
        </div>

        <div style={{ maxWidth:1100, margin:"0 auto", padding:"48px 24px 80px", display:"grid", gridTemplateColumns:"1fr 1fr", gap:40, alignItems:"start" }}>
          {/* Left */}
          <div style={{ display:"flex", flexDirection:"column", gap:20 }}>
            <div style={{ display:"grid", gridTemplateColumns:"1fr 1fr", gap:14 }}>
              {contacts.map(c => (
                <div key={c.label} style={{ background:"#fff", borderRadius:16, padding:"20px 22px", border:"1px solid #e8edf8", boxShadow:"0 2px 12px rgba(10,22,40,.05)" }}>
                  <div style={{ fontSize:"1.6rem", marginBottom:10 }}>{c.icon}</div>
                  <div style={{ fontSize:".72rem", fontWeight:700, color:"#6b7fa8", textTransform:"uppercase", letterSpacing:1, marginBottom:4 }}>{c.label}</div>
                  <div style={{ fontWeight:700, color:"#08112a", fontSize:".88rem", marginBottom:3 }}>{c.value}</div>
                  <div style={{ fontSize:".72rem", color:"#6b7fa8" }}>{c.sub}</div>
                </div>
              ))}
            </div>
            <div style={{ borderRadius:16, overflow:"hidden", border:"1px solid #e8edf8", boxShadow:"0 4px 20px rgba(10,22,40,.08)" }}>
              <iframe
                src="https://www.google.com/maps/embed?pb=!1m18!1m12!1m3!1d3962.2!2d107.5!3d-6.9!2m3!1f0!2f0!3f0!3m2!1i1024!2i768!4f13.1!3m3!1m2!1s0x0%3A0x0!2sUniversitas+Islam+Dr+Khez+Muttaqien!5e0!3m2!1sid!2sid!4v1!5m2!1sid!2sid"
                width="100%" height="260" style={{ border:0, display:"block" }} allowFullScreen loading="lazy"
                referrerPolicy="no-referrer-when-downgrade" title="Lokasi FTIK UNISMU" />
            </div>
            <div style={{ background:"#fff", borderRadius:16, padding:"22px 24px", border:"1px solid #e8edf8", boxShadow:"0 2px 12px rgba(10,22,40,.05)" }}>
              <div style={{ fontSize:".8rem", fontWeight:700, color:"#374a7a", textTransform:"uppercase", letterSpacing:1, marginBottom:16 }}>Media Sosial</div>
              <div style={{ display:"flex", flexDirection:"column", gap:10 }}>
                {socials.map(s => (
                  <a key={s.label} href={s.url} target="_blank" rel="noopener noreferrer"
                    style={{ display:"flex", alignItems:"center", gap:12, padding:"10px 14px", borderRadius:10, background:"#f8faff", border:"1px solid #e8edf8", textDecoration:"none" }}>
                    <span style={{ fontSize:"1.4rem" }}>{s.icon}</span>
                    <div>
                      <div style={{ fontWeight:700, color:"#08112a", fontSize:".85rem" }}>{s.label}</div>
                      <div style={{ fontSize:".72rem", color:"#6b7fa8" }}>{s.handle}</div>
                    </div>
                    <span style={{ marginLeft:"auto", color:"#2563eb", fontWeight:700 }}>→</span>
                  </a>
                ))}
              </div>
            </div>
          </div>

          {/* Right: Contact Form */}
          <div style={{ background:"#fff", borderRadius:20, padding:"36px 40px", border:"1px solid #e8edf8", boxShadow:"0 4px 24px rgba(10,22,40,.08)" }}>
            <h2 style={{ fontFamily:"var(--font-sora,sans-serif)", fontSize:"1.3rem", fontWeight:800, color:"#08112a", marginBottom:6 }}>Kirim Pesan</h2>
            <p style={{ color:"#6b7fa8", fontSize:".85rem", marginBottom:24 }}>Isi formulir dan kami akan merespons secepatnya.</p>

            {/* Status messages */}
            {status === "success" && (
              <div style={{ padding:"14px 18px", borderRadius:12, background:"#dcfce7", color:"#166534", fontWeight:600, marginBottom:20, fontSize:".88rem", border:"1px solid #86efac" }}>
                ✅ Pesan berhasil dikirim! Tim kami akan menghubungi Anda dalam 1×24 jam kerja.
              </div>
            )}
            {(status === "error" || errorMsg) && (
              <div style={{ padding:"14px 18px", borderRadius:12, background:"#fee2e2", color:"#991b1b", fontWeight:600, marginBottom:20, fontSize:".88rem", border:"1px solid #fca5a5" }}>
                ❌ {errorMsg}
              </div>
            )}

            {[
              { key:"nama",  label:"Nama Lengkap *", type:"text",  ph:"Nama lengkap Anda" },
              { key:"email", label:"Email *",         type:"email", ph:"email@contoh.com" },
              { key:"phone", label:"No. Telepon / WhatsApp", type:"tel", ph:"08xx-xxxx-xxxx" },
            ].map(f => (
              <div key={f.key} style={{ marginBottom:16 }}>
                <label style={{ display:"block", fontSize:".82rem", fontWeight:700, color:"#374a7a", marginBottom:6 }}>{f.label}</label>
                <input type={f.type} value={(form as Record<string,string>)[f.key]} placeholder={f.ph}
                  onChange={e => { setForm({...form,[f.key]:e.target.value}); if(errorMsg) setErrorMsg(""); }}
                  disabled={status==="loading" || status==="success"}
                  style={{ width:"100%", padding:"10px 14px", borderRadius:10, border:"1.5px solid #e8edf8", fontSize:".88rem", fontFamily:"inherit", outline:"none", color:"#374a7a", background: status==="success"?"#f8faff":"#fff" }} />
              </div>
            ))}

            <div style={{ marginBottom:16 }}>
              <label style={{ display:"block", fontSize:".82rem", fontWeight:700, color:"#374a7a", marginBottom:6 }}>Keperluan</label>
              <select value={form.keperluan} onChange={e => setForm({...form,keperluan:e.target.value})} disabled={status==="loading" || status==="success"}
                style={{ width:"100%", padding:"10px 14px", borderRadius:10, border:"1.5px solid #e8edf8", fontSize:".88rem", fontFamily:"inherit", outline:"none", background:"#fff", color:"#374a7a" }}>
                <option value="">-- Pilih keperluan --</option>
                {["Informasi PMB","Akademik","Beasiswa","Kerjasama","Pengaduan","Lainnya"].map(k=><option key={k}>{k}</option>)}
              </select>
            </div>

            <div style={{ marginBottom:24 }}>
              <label style={{ display:"block", fontSize:".82rem", fontWeight:700, color:"#374a7a", marginBottom:6 }}>Pesan *</label>
              <textarea rows={5} value={form.pesan} placeholder="Tuliskan pesan atau pertanyaan Anda secara detail..." disabled={status==="loading" || status==="success"}
                onChange={e => { setForm({...form,pesan:e.target.value}); if(errorMsg) setErrorMsg(""); }}
                style={{ width:"100%", padding:"10px 14px", borderRadius:10, border:"1.5px solid #e8edf8", fontSize:".88rem", fontFamily:"inherit", outline:"none", color:"#374a7a", resize:"vertical", background: status==="success"?"#f8faff":"#fff" }} />
            </div>

            <button onClick={handleSubmit} disabled={status==="loading" || status==="success"}
              style={{ width:"100%", padding:"13px", borderRadius:12, background: status==="success" ? "#10b981" : "linear-gradient(135deg,#2563eb,#1b4590)", color:"#fff", border:"none", fontWeight:800, fontSize:"1rem", fontFamily:"inherit", cursor: status==="loading"||status==="success" ? "not-allowed" : "pointer", boxShadow:"0 6px 20px rgba(37,99,235,.4)", opacity: status==="loading" ? 0.8 : 1, display:"flex", alignItems:"center", justifyContent:"center", gap:10 }}>
              {status==="loading" ? (
                <><span style={{ width:18, height:18, border:"2px solid rgba(255,255,255,.4)", borderTopColor:"#fff", borderRadius:"50%", animation:"spin .7s linear infinite", display:"inline-block" }}/>Mengirim...</>
              ) : status==="success" ? "✅ Pesan Terkirim" : "📤 Kirim Pesan"}
            </button>

            <p style={{ fontSize:".72rem", color:"#6b7fa8", textAlign:"center", marginTop:14, lineHeight:1.6 }}>
              Dengan mengirim pesan, Anda menyetujui kebijakan privasi kami.<br/>Data hanya digunakan untuk keperluan komunikasi resmi FTIK UNISMU.
            </p>
          </div>
        </div>
      </main>
      <style>{`@keyframes spin{to{transform:rotate(360deg)}}`}</style>
      <Footer />
    </>
  );
}
