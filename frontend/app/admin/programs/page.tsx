"use client";
import { useState, useEffect } from "react";
import { programApi, type StudyProgram } from "../../../lib/api";
import { useAdmin } from "../context/AdminContext";
import { PageHeader, Btn, Input, Textarea, Modal } from "../components/UI";

export default function ProgramsPage() {
  const { showToast } = useAdmin();
  const [programs, setPrograms] = useState<StudyProgram[]>([]);
  const [loading, setLoading] = useState(true);
  const [editItem, setEditItem] = useState<StudyProgram | null>(null);
  const [saving, setSaving] = useState(false);
  const [form, setForm] = useState<Partial<StudyProgram>>({});

  useEffect(() => {
    programApi.list().then(res => {
      if (res.success && res.data) setPrograms(res.data as StudyProgram[]);
      setLoading(false);
    });
  }, []);

  const openEdit = (p: StudyProgram) => {
    setEditItem(p);
    setForm({ ...p });
  };

  const handleSave = async () => {
    if (!editItem) return;
    setSaving(true);
    const res = await programApi.update(editItem.id, form);
    if (res.success) {
      showToast("Program studi diperbarui", "success");
      setEditItem(null);
      programApi.list().then(r => { if (r.success && r.data) setPrograms(r.data as StudyProgram[]); });
    } else showToast(res.message ?? "Gagal", "error");
    setSaving(false);
  };

  const set = (k: keyof StudyProgram, v: unknown) => setForm(f => ({ ...f, [k]: v }));

  const accColors: Record<string, string> = { A: "#dcfce7", B: "#fef9c3", C: "#fee2e2" };

  if (loading) return <div style={{ textAlign: "center", padding: 60, color: "#6b7fa8" }}>⏳ Memuat program studi...</div>;

  return (
    <div>
      <PageHeader title="🎓 Program Studi" subtitle="Edit informasi program studi" />

      <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fill, minmax(320px, 1fr))", gap: 20 }}>
        {programs.map(p => (
          <div key={p.id} style={{ background: "#fff", borderRadius: 18, border: "1px solid #e8edf8", padding: 24, boxShadow: "0 2px 12px rgba(10,22,40,0.05)" }}>
            <div style={{ display: "flex", justifyContent: "space-between", alignItems: "flex-start", marginBottom: 16 }}>
              <div style={{ display: "flex", alignItems: "center", gap: 12 }}>
                <div style={{ width: 48, height: 48, borderRadius: 14, background: p.color ?? "#2563eb", display: "flex", alignItems: "center", justifyContent: "center", fontSize: "1.4rem" }}>
                  {p.icon ?? "🎓"}
                </div>
                <div>
                  <div style={{ fontFamily: "'Sora',sans-serif", fontWeight: 800, color: "#08112a", fontSize: "0.95rem" }}>{p.name}</div>
                  <div style={{ fontSize: "0.73rem", color: "#6b7fa8" }}>{p.nameEn}</div>
                </div>
              </div>
              <div style={{ display: "flex", gap: 8 }}>
                <span style={{ padding: "3px 10px", borderRadius: 6, background: accColors[p.accreditation] ?? "#f0f4ff", color: "#0b1a38", fontSize: "0.72rem", fontWeight: 700 }}>Akreditasi {p.accreditation}</span>
                <span style={{ padding: "3px 10px", borderRadius: 6, background: "#eff6ff", color: "#2563eb", fontSize: "0.72rem", fontWeight: 700 }}>{p.level}</span>
              </div>
            </div>

            <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 8, marginBottom: 14 }}>
              {[["Ketua Prodi", p.headName ?? "—"], ["Mahasiswa", `${p.studentCount} orang`]].map(([k, v]) => (
                <div key={k} style={{ background: "#f8faff", borderRadius: 9, padding: "9px 12px" }}>
                  <div style={{ fontSize: "0.66rem", color: "#6b7fa8", fontWeight: 600, textTransform: "uppercase" }}>{k}</div>
                  <div style={{ fontSize: "0.8rem", color: "#0b1a38", fontWeight: 600, marginTop: 2 }}>{v}</div>
                </div>
              ))}
            </div>

            <p style={{ fontSize: "0.79rem", color: "#374a7a", lineHeight: 1.5, marginBottom: 16 }}>
              {(p.description ?? "").slice(0, 120)}{(p.description ?? "").length > 120 ? "..." : ""}
            </p>

            <Btn onClick={() => openEdit(p)} variant="secondary">✏️ Edit Program Studi</Btn>
          </div>
        ))}
      </div>

      <Modal open={!!editItem} onClose={() => setEditItem(null)} title={`Edit: ${editItem?.name}`} width={700}>
        <div style={{ display: "flex", flexDirection: "column", gap: 14 }}>
          <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 12 }}>
            <Input label="Nama (ID)" value={String(form.name ?? "")} onChange={v => set("name", v)} />
            <Input label="Nama (EN)" value={String(form.nameEn ?? "")} onChange={v => set("nameEn", v)} />
            <Input label="Ketua Program Studi" value={String(form.headName ?? "")} onChange={v => set("headName", v)} />
            <Input label="Akreditasi" value={String(form.accreditation ?? "")} onChange={v => set("accreditation", v)} />
            <Input label="Jumlah Mahasiswa" type="number" value={String(form.studentCount ?? 0)} onChange={v => set("studentCount", parseInt(v))} />
            <Input label="Warna (hex)" value={String(form.color ?? "")} onChange={v => set("color", v)} />
          </div>
          <Textarea label="Deskripsi (ID)" value={String(form.description ?? "")} onChange={v => set("description", v)} rows={4} />
          <Textarea label="Deskripsi (EN)" value={String(form.descriptionEn ?? "")} onChange={v => set("descriptionEn", v)} rows={4} />
          <Textarea label="Visi" value={String(form.vision ?? "")} onChange={v => set("vision", v)} rows={3} />
          <Textarea label="Misi" value={String(form.mission ?? "")} onChange={v => set("mission", v)} rows={4} />
          <div style={{ display: "flex", gap: 12, justifyContent: "flex-end", paddingTop: 8, borderTop: "1px solid #f0f4ff" }}>
            <Btn variant="secondary" onClick={() => setEditItem(null)}>Batal</Btn>
            <Btn onClick={handleSave} loading={saving}>Simpan</Btn>
          </div>
        </div>
      </Modal>
    </div>
  );
}
