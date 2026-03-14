export default function Loading() {
  return (
    <div style={{ minHeight: "60vh", display: "flex", alignItems: "center", justifyContent: "center", flexDirection: "column", gap: 16 }}>
      <div style={{ width: 48, height: 48, borderRadius: "50%", border: "4px solid #e8edf8", borderTopColor: "#2563eb", animation: "spin 0.8s linear infinite" }} />
      <p style={{ color: "#6b7fa8", fontSize: ".88rem" }}>Memuat...</p>
      <style>{`@keyframes spin{to{transform:rotate(360deg)}}`}</style>
    </div>
  );
}
