"use client";
import { useState, useEffect } from "react";
import { PageHeader, Badge } from "../components/UI";
import { contactApi } from "../../../lib/api";

interface ContactMsg {
  id: number; nama: string; email: string; phone?: string;
  keperluan?: string; pesan: string; createdAt: string; read: boolean;
}

export default function AdminContactsPage() {
  const [msgs, setMsgs] = useState<ContactMsg[]>([]);
  const [loading, setLoading] = useState(true);
  const [selected, setSelected] = useState<ContactMsg | null>(null);

  const load = () => {
    setLoading(true);
    contactApi.list().then(res => {
      if (res.success) setMsgs(res.data as ContactMsg[]);
      setLoading(false);
    });
  };
  useEffect(() => { load(); }, []);

  const markRead = async (id: number) => {
    await contactApi.markRead(id);
    setMsgs(prev => prev.map(m => m.id === id ? { ...m, read: true } : m));
  };

  const unread = msgs.filter(m => !m.read).length;

  return (
    <div style={{ display: "flex", gap: 24, height: "calc(100vh - 120px)", minHeight: 500 }}>
      {/* List panel */}
      <div style={{ width: 360, flexShrink: 0, background: "#fff", borderRadius: 16, border: "1px solid #e8edf8", boxShadow: "0 2px 12px rgba(10,22,40,.05)", display: "flex", flexDirection: "column", overflow: "hidden" }}>
        <div style={{ padding: "20px 24px", borderBottom: "1px solid #f0f4ff" }}>
          <PageHeader title={`📬 Pesan Kontak`} sub={`${unread} belum dibaca`} />
        </div>
        <div style={{ overflowY: "auto", flex: 1 }}>
          {loading ? (
            <div style={{ textAlign: "center", padding: 40, color: "#6b7fa8" }}>⏳ Memuat...</div>
          ) : msgs.length === 0 ? (
            <div style={{ textAlign: "center", padding: 40, color: "#6b7fa8" }}>
              <div style={{ fontSize: "2.5rem", marginBottom: 10 }}>📭</div>
              <p style={{ fontSize: ".85rem" }}>Belum ada pesan masuk.</p>
            </div>
          ) : msgs.map(m => (
            <div key={m.id} onClick={() => { setSelected(m); if (!m.read) markRead(m.id); }}
              style={{ padding: "14px 20px", borderBottom: "1px solid #f0f4ff", cursor: "pointer", background: selected?.id === m.id ? "#eff6ff" : m.read ? "#fff" : "#fefce8", transition: "background .15s" }}>
              <div style={{ display: "flex", justifyContent: "space-between", marginBottom: 4 }}>
                <span style={{ fontWeight: m.read ? 600 : 800, color: "#08112a", fontSize: ".88rem" }}>{m.nama}</span>
                {!m.read && <span style={{ width: 8, height: 8, borderRadius: "50%", background: "#2563eb", flexShrink: 0, marginTop: 4 }} />}
              </div>
              <div style={{ fontSize: ".75rem", color: "#6b7fa8", marginBottom: 4 }}>{m.email}</div>
              {m.keperluan && <div style={{ fontSize: ".7rem", padding: "2px 8px", borderRadius: 6, background: "#f0f4ff", color: "#374a7a", display: "inline-block", marginBottom: 4 }}>{m.keperluan}</div>}
              <div style={{ fontSize: ".78rem", color: "#374a7a", overflow: "hidden", textOverflow: "ellipsis", whiteSpace: "nowrap" }}>{m.pesan}</div>
              <div style={{ fontSize: ".65rem", color: "#c8d4ea", marginTop: 4 }}>{new Date(m.createdAt).toLocaleString("id-ID")}</div>
            </div>
          ))}
        </div>
      </div>

      {/* Detail panel */}
      <div style={{ flex: 1, background: "#fff", borderRadius: 16, border: "1px solid #e8edf8", boxShadow: "0 2px 12px rgba(10,22,40,.05)", display: "flex", flexDirection: "column", overflow: "hidden" }}>
        {!selected ? (
          <div style={{ display: "flex", alignItems: "center", justifyContent: "center", height: "100%", flexDirection: "column", color: "#6b7fa8", gap: 12 }}>
            <div style={{ fontSize: "3rem" }}>✉️</div>
            <p style={{ fontSize: ".9rem" }}>Pilih pesan untuk melihat detailnya</p>
          </div>
        ) : (
          <div style={{ padding: "28px 32px", overflowY: "auto" }}>
            <div style={{ display: "flex", justifyContent: "space-between", alignItems: "flex-start", marginBottom: 24 }}>
              <div>
                <h2 style={{ fontFamily: "var(--font-sora,sans-serif)", fontWeight: 800, color: "#08112a", fontSize: "1.2rem", marginBottom: 4 }}>{selected.nama}</h2>
                <div style={{ display: "flex", gap: 10, flexWrap: "wrap", fontSize: ".8rem", color: "#6b7fa8" }}>
                  <span>✉️ {selected.email}</span>
                  {selected.phone && <span>📞 {selected.phone}</span>}
                  <span>🕐 {new Date(selected.createdAt).toLocaleString("id-ID", { day: "numeric", month: "long", year: "numeric", hour: "2-digit", minute: "2-digit" })}</span>
                </div>
              </div>
              <Badge color={selected.read ? "gray" : "blue"}>{selected.read ? "✓ Dibaca" : "● Baru"}</Badge>
            </div>
            {selected.keperluan && (
              <div style={{ marginBottom: 20, padding: "10px 16px", background: "#f0f4ff", borderRadius: 10, fontSize: ".85rem", fontWeight: 600, color: "#1b4590" }}>
                📌 Keperluan: {selected.keperluan}
              </div>
            )}
            <div style={{ background: "#f8faff", borderRadius: 12, padding: "20px 24px", border: "1px solid #e8edf8" }}>
              <div style={{ fontSize: ".75rem", fontWeight: 700, color: "#6b7fa8", textTransform: "uppercase", letterSpacing: 1, marginBottom: 12 }}>Isi Pesan</div>
              <p style={{ color: "#374a7a", lineHeight: 1.8, fontSize: ".92rem", whiteSpace: "pre-wrap" }}>{selected.pesan}</p>
            </div>
            <div style={{ marginTop: 24, display: "flex", gap: 10 }}>
              <a href={`mailto:${selected.email}?subject=Re: ${selected.keperluan || "Pesan Anda"} - FTIK UNISMU`}
                style={{ padding: "10px 20px", borderRadius: 10, background: "linear-gradient(135deg,#2563eb,#1b4590)", color: "#fff", fontWeight: 700, fontSize: ".85rem", textDecoration: "none", display: "inline-flex", alignItems: "center", gap: 8 }}>
                ↩️ Balas via Email
              </a>
              {selected.phone && (
                <a href={`https://wa.me/${selected.phone.replace(/[^0-9]/g, "")}`} target="_blank" rel="noopener noreferrer"
                  style={{ padding: "10px 20px", borderRadius: 10, background: "#25d366", color: "#fff", fontWeight: 700, fontSize: ".85rem", textDecoration: "none", display: "inline-flex", alignItems: "center", gap: 8 }}>
                  💬 WhatsApp
                </a>
              )}
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
