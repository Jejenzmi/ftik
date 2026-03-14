"use client";
import { useState, useEffect } from "react";
import { activityApi } from "../../../lib/api";
import { PageHeader, Badge } from "../components/UI";

interface Activity {
  id:number; action:string; entity:string; entityId?:number;
  description:string; createdAt:string; ipAddress?:string;
  user:{ fullName:string; username:string; role:string; };
}

const ACTION_COLOR: Record<string, "blue"|"green"|"red"|"yellow"|"gray"> = {
  CREATE:"green", UPDATE:"blue", DELETE:"red", LOGIN:"gray", LOGOUT:"gray", TOGGLE:"yellow",
};
const ACTION_ICON: Record<string,string> = {
  CREATE:"➕", UPDATE:"✏️", DELETE:"🗑️", LOGIN:"🔑", LOGOUT:"🚪", TOGGLE:"🔄",
};

export default function AdminActivityPage() {
  const [items, setItems] = useState<Activity[]>([]);
  const [loading, setLoading] = useState(true);
  const [page, setPage] = useState(1);
  const [totalPages, setTotalPages] = useState(1);
  const [filterAction, setFilterAction] = useState("");
  const [search, setSearch] = useState("");

  const load = (p = page) => {
    setLoading(true);
    activityApi.list({ page: String(p), limit:"20" }).then(res => {
      if (res.success) {
        const d = res.data as { items:Activity[]; pagination:{ totalPages:number } };
        setItems(d.items ?? []);
        setTotalPages(d.pagination?.totalPages ?? 1);
      }
      setLoading(false);
    });
  };

  useEffect(() => { load(); }, [page]);

  const filtered = items.filter(a => {
    if (filterAction && a.action !== filterAction) return false;
    if (search && !a.description.toLowerCase().includes(search.toLowerCase()) && !a.user.fullName.toLowerCase().includes(search.toLowerCase())) return false;
    return true;
  });

  return (
    <div>
      <PageHeader title="📊 Activity Log" sub="Riwayat seluruh aktivitas di admin panel" />

      {/* Filters */}
      <div style={{ display:"flex", gap:12, marginBottom:20, flexWrap:"wrap" }}>
        <input value={search} onChange={e => setSearch(e.target.value)} placeholder="🔍 Cari aktivitas atau pengguna..."
          style={{ flex:1, minWidth:200, padding:"9px 14px", borderRadius:10, border:"1.5px solid #e8edf8", fontSize:".85rem", fontFamily:"inherit", outline:"none" }} />
        <select value={filterAction} onChange={e => setFilterAction(e.target.value)}
          style={{ padding:"9px 14px", borderRadius:10, border:"1.5px solid #e8edf8", fontSize:".85rem", fontFamily:"inherit", outline:"none", background:"#fff", color:"#374a7a" }}>
          <option value="">Semua Aksi</option>
          {["CREATE","UPDATE","DELETE","LOGIN","LOGOUT","TOGGLE"].map(a => <option key={a}>{a}</option>)}
        </select>
      </div>

      <div style={{ background:"#fff", borderRadius:16, border:"1px solid #e8edf8", overflow:"hidden", boxShadow:"0 2px 12px rgba(10,22,40,.05)" }}>
        {loading ? (
          <div style={{ textAlign:"center", padding:60, color:"#6b7fa8" }}>⏳ Memuat log aktivitas...</div>
        ) : filtered.length === 0 ? (
          <div style={{ textAlign:"center", padding:60, color:"#6b7fa8" }}>
            <div style={{ fontSize:"3rem", marginBottom:12 }}>📭</div>
            <p>Tidak ada aktivitas yang cocok.</p>
          </div>
        ) : (
          <div style={{ display:"flex", flexDirection:"column" }}>
            {filtered.map((a, i) => (
              <div key={a.id} style={{ display:"flex", gap:14, padding:"14px 20px", borderBottom: i < filtered.length-1 ? "1px solid #f0f4ff" : "none", alignItems:"flex-start" }}
                onMouseEnter={e => (e.currentTarget as HTMLElement).style.background="#f8faff"}
                onMouseLeave={e => (e.currentTarget as HTMLElement).style.background=""}>
                <div style={{ width:38, height:38, borderRadius:10, background:a.action==="CREATE"?"#dcfce7":a.action==="DELETE"?"#fee2e2":a.action==="UPDATE"?"#eff6ff":"#f0f4ff", display:"flex", alignItems:"center", justifyContent:"center", fontSize:"1.1rem", flexShrink:0 }}>
                  {ACTION_ICON[a.action] ?? "📝"}
                </div>
                <div style={{ flex:1, minWidth:0 }}>
                  <div style={{ display:"flex", alignItems:"center", gap:8, marginBottom:3, flexWrap:"wrap" }}>
                    <Badge color={ACTION_COLOR[a.action] ?? "gray"}>{a.action}</Badge>
                    <span style={{ fontSize:".72rem", padding:"2px 8px", borderRadius:6, background:"#f0f4ff", color:"#374a7a", fontWeight:600 }}>{a.entity}</span>
                    <span style={{ fontWeight:700, color:"#08112a", fontSize:".85rem" }}>{a.user.fullName}</span>
                    <span style={{ fontSize:".72rem", color:"#6b7fa8" }}>@{a.user.username}</span>
                  </div>
                  <p style={{ fontSize:".82rem", color:"#374a7a", margin:0, overflow:"hidden", textOverflow:"ellipsis", whiteSpace:"nowrap" }}>{a.description}</p>
                </div>
                <div style={{ textAlign:"right", flexShrink:0 }}>
                  <div style={{ fontSize:".72rem", color:"#6b7fa8", whiteSpace:"nowrap" }}>
                    {new Date(a.createdAt).toLocaleString("id-ID",{day:"numeric",month:"short",hour:"2-digit",minute:"2-digit"})}
                  </div>
                  {a.ipAddress && <div style={{ fontSize:".65rem", color:"#c8d4ea", marginTop:2 }}>{a.ipAddress}</div>}
                </div>
              </div>
            ))}
          </div>
        )}
      </div>

      {/* Pagination */}
      {totalPages > 1 && (
        <div style={{ display:"flex", justifyContent:"center", gap:6, marginTop:20 }}>
          <button onClick={() => setPage(p => Math.max(1, p-1))} disabled={page===1}
            style={{ padding:"7px 14px", borderRadius:8, border:"1.5px solid #e8edf8", background:"#fff", cursor:page===1?"not-allowed":"pointer", color:"#374a7a", fontSize:".82rem", opacity:page===1?.5:1 }}>← Prev</button>
          {Array.from({length:Math.min(5,totalPages)},(_,i)=>i+1).map(p => (
            <button key={p} onClick={() => setPage(p)}
              style={{ width:36, height:36, borderRadius:8, border:"1.5px solid", borderColor:p===page?"#2563eb":"#e8edf8", background:p===page?"#2563eb":"#fff", color:p===page?"#fff":"#374a7a", fontWeight:600, cursor:"pointer", fontSize:".85rem" }}>{p}</button>
          ))}
          <button onClick={() => setPage(p => Math.min(totalPages, p+1))} disabled={page===totalPages}
            style={{ padding:"7px 14px", borderRadius:8, border:"1.5px solid #e8edf8", background:"#fff", cursor:page===totalPages?"not-allowed":"pointer", color:"#374a7a", fontSize:".82rem", opacity:page===totalPages?.5:1 }}>Next →</button>
        </div>
      )}
    </div>
  );
}
