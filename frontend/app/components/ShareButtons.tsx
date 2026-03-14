"use client";
import { useEffect, useState } from "react";

interface Props { title: string; }

export default function ShareButtons({ title }: Props) {
  const [url, setUrl] = useState("");
  useEffect(() => { setUrl(window.location.href); }, []);

  if (!url) return null;

  const shares = [
    { label:"WhatsApp", icon:"💬", color:"#25d366", href:`https://wa.me/?text=${encodeURIComponent(title + " - " + url)}` },
    { label:"Facebook", icon:"📘", color:"#1877f2", href:`https://www.facebook.com/sharer/sharer.php?u=${encodeURIComponent(url)}` },
    { label:"Twitter",  icon:"🐦", color:"#1da1f2", href:`https://twitter.com/intent/tweet?text=${encodeURIComponent(title)}&url=${encodeURIComponent(url)}` },
  ];

  const copyLink = () => { navigator.clipboard.writeText(url).catch(()=>{}); };

  return (
    <div style={{ marginTop:28, paddingTop:20, borderTop:"1px solid #e8edf8", display:"flex", gap:10, flexWrap:"wrap", alignItems:"center" }}>
      <span style={{ fontSize:".8rem", fontWeight:600, color:"#6b7fa8" }}>Bagikan:</span>
      {shares.map(s => (
        <a key={s.label} href={s.href} target="_blank" rel="noopener noreferrer"
          style={{ padding:"7px 16px", borderRadius:8, background:s.color, color:"#fff", fontSize:".78rem", fontWeight:600, display:"inline-flex", alignItems:"center", gap:5, textDecoration:"none" }}>
          {s.icon} {s.label}
        </a>
      ))}
      <button onClick={copyLink}
        style={{ padding:"7px 16px", borderRadius:8, background:"#f0f4ff", color:"#374a7a", fontSize:".78rem", fontWeight:600, border:"1px solid #e8edf8", cursor:"pointer", display:"inline-flex", alignItems:"center", gap:5 }}>
        🔗 Salin Link
      </button>
    </div>
  );
}
