"use client";
import React, { useState, ReactNode, useRef } from "react";

/* ── Stat Card ──────────────────────────────────────────── */
interface StatCardProps { icon: string; label: string; value: string; change?: string; up?: boolean; color?: string; }
export function StatCard({ icon, label, value, change, up = true, color = "#2563eb" }: StatCardProps) {
  return (
    <div style={{ background: "#fff", borderRadius: 16, padding: "22px 24px", boxShadow: "0 2px 16px rgba(10,22,40,0.07)", border: "1px solid #e8edf8", display: "flex", flexDirection: "column", gap: 12 }}>
      <div style={{ display: "flex", alignItems: "flex-start", justifyContent: "space-between" }}>
        <div style={{ width: 46, height: 46, borderRadius: 12, background: `${color}15`, display: "flex", alignItems: "center", justifyContent: "center", fontSize: "1.4rem" }}>{icon}</div>
        {change && (
          <span style={{ fontSize: "0.72rem", fontWeight: 700, color: up ? "#10b981" : "#ef4444", background: up ? "#d1fae5" : "#fee2e2", padding: "3px 10px", borderRadius: 50 }}>
            {up ? "↑" : "↓"} {change}
          </span>
        )}
      </div>
      <div>
        <div style={{ fontFamily: "'Sora',sans-serif", fontSize: "1.8rem", fontWeight: 800, color: "#08112a", lineHeight: 1 }}>{value}</div>
        <div style={{ fontSize: "0.77rem", color: "#6b7fa8", marginTop: 5 }}>{label}</div>
      </div>
    </div>
  );
}

/* ── Page Header ─────────────────────────────────────────── */
interface PageHeaderProps { title: string; sub?: string; subtitle?: string; action?: ReactNode; }
export function PageHeader({ title, sub, subtitle, action }: PageHeaderProps) {
  const desc = sub || subtitle;
  return (
    <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between", marginBottom: 28, flexWrap: "wrap", gap: 12 }}>
      <div>
        <h2 style={{ fontFamily: "'Sora',sans-serif", fontSize: "1.25rem", fontWeight: 800, color: "#08112a" }}>{title}</h2>
        {desc && <p style={{ fontSize: "0.8rem", color: "#6b7fa8", marginTop: 3 }}>{desc}</p>}
      </div>
      {action}
    </div>
  );
}

/* ── Button ──────────────────────────────────────────────── */
interface BtnProps { children: ReactNode; onClick?: () => void; variant?: "primary" | "secondary" | "danger" | "ghost"; size?: "sm" | "md" | "lg"; icon?: string; type?: "button" | "submit"; disabled?: boolean; loading?: boolean; }
export function Btn({ children, onClick, variant = "primary", size = "md", icon, type = "button", disabled, loading }: BtnProps) {
  const styles: Record<string, React.CSSProperties> = {
    primary:   { background: "linear-gradient(135deg,#2563eb,#1b4590)", color: "#fff", border: "none", boxShadow: "0 4px 12px rgba(37,99,235,0.3)" },
    secondary: { background: "#f0f4ff", color: "#163360", border: "1px solid #c8d4ea" },
    danger:    { background: "linear-gradient(135deg,#ef4444,#dc2626)", color: "#fff", border: "none" },
    ghost:     { background: "transparent", color: "#6b7fa8", border: "1px solid #e8edf8" },
  };
  const sizes: Record<string, React.CSSProperties> = {
    sm: { padding: "6px 14px", fontSize: "0.76rem", borderRadius: 8 },
    md: { padding: "9px 20px", fontSize: "0.84rem", borderRadius: 10 },
    lg: { padding: "12px 28px", fontSize: "0.9rem", borderRadius: 12 },
  };
  return (
    <button type={type} onClick={onClick} disabled={disabled || loading}
      style={{ display: "inline-flex", alignItems: "center", gap: 7, cursor: (disabled || loading) ? "not-allowed" : "pointer", fontWeight: 600, transition: "all .18s", opacity: (disabled || loading) ? 0.7 : 1, ...styles[variant], ...sizes[size] }}>
      {loading && <span style={{ display: "inline-block", width: 13, height: 13, border: "2px solid rgba(255,255,255,0.3)", borderTopColor: variant === "secondary" ? "#2563eb" : "#fff", borderRadius: "50%", animation: "spin .7s linear infinite" }} />}
      {!loading && icon && <span>{icon}</span>}
      {children}
    </button>
  );
}

/* ── Input ────────────────────────────────────────────────── */
interface InputProps { label?: string; placeholder?: string; value?: string; onChange?: (v: string) => void; type?: string; required?: boolean; hint?: string; icon?: string; }
export function Input({ label, placeholder, value, onChange, type = "text", required, hint, icon }: InputProps) {
  return (
    <div style={{ display: "flex", flexDirection: "column", gap: 6 }}>
      {label && <label style={{ fontSize: "0.78rem", fontWeight: 600, color: "#374a7a" }}>{label}{required && <span style={{ color: "#ef4444" }}> *</span>}</label>}
      <div style={{ position: "relative" }}>
        {icon && <span style={{ position: "absolute", left: 12, top: "50%", transform: "translateY(-50%)", fontSize: "0.9rem" }}>{icon}</span>}
        <input type={type} placeholder={placeholder} value={value} onChange={e => onChange?.(e.target.value)}
          style={{ width: "100%", padding: icon ? "9px 12px 9px 36px" : "9px 14px", borderRadius: 10, border: "1.5px solid #dde4f0", background: "#fafbff", fontSize: "0.84rem", color: "#0b1a38", outline: "none", transition: "border .18s", boxSizing: "border-box" }}
          onFocus={e => (e.target.style.borderColor = "#2563eb")}
          onBlur={e => (e.target.style.borderColor = "#dde4f0")}
        />
      </div>
      {hint && <span style={{ fontSize: "0.7rem", color: "#6b7fa8" }}>{hint}</span>}
    </div>
  );
}

/* ── Textarea ────────────────────────────────────────────── */
interface TextareaProps { label?: string; placeholder?: string; value?: string; onChange?: (v: string) => void; rows?: number; required?: boolean; }
export function Textarea({ label, placeholder, value, onChange, rows = 4, required }: TextareaProps) {
  return (
    <div style={{ display: "flex", flexDirection: "column", gap: 6 }}>
      {label && <label style={{ fontSize: "0.78rem", fontWeight: 600, color: "#374a7a" }}>{label}{required && <span style={{ color: "#ef4444" }}> *</span>}</label>}
      <textarea rows={rows} placeholder={placeholder} value={value} onChange={e => onChange?.(e.target.value)}
        style={{ width: "100%", padding: "10px 14px", borderRadius: 10, border: "1.5px solid #dde4f0", background: "#fafbff", fontSize: "0.84rem", color: "#0b1a38", outline: "none", resize: "vertical", fontFamily: "inherit", transition: "border .18s", boxSizing: "border-box" }}
        onFocus={e => (e.target.style.borderColor = "#2563eb")}
        onBlur={e => (e.target.style.borderColor = "#dde4f0")}
      />
    </div>
  );
}

/* ── Select ────────────────────────────────────────────────── */
interface SelectProps { label?: string; options: { value: string; label: string }[]; value?: string; onChange?: (v: string) => void; required?: boolean; }
export function Select({ label, options, value, onChange, required }: SelectProps) {
  return (
    <div style={{ display: "flex", flexDirection: "column", gap: 6 }}>
      {label && <label style={{ fontSize: "0.78rem", fontWeight: 600, color: "#374a7a" }}>{label}{required && <span style={{ color: "#ef4444" }}> *</span>}</label>}
      <select value={value} onChange={e => onChange?.(e.target.value)}
        style={{ width: "100%", padding: "9px 14px", borderRadius: 10, border: "1.5px solid #dde4f0", background: "#fafbff", fontSize: "0.84rem", color: "#0b1a38", outline: "none", cursor: "pointer" }}
        onFocus={e => (e.target.style.borderColor = "#2563eb")}
        onBlur={e => (e.target.style.borderColor = "#dde4f0")}
      >
        {options.map(o => <option key={o.value} value={o.value}>{o.label}</option>)}
      </select>
    </div>
  );
}

/* ── Card ────────────────────────────────────────────────── */
interface CardProps { children: ReactNode; title?: string; action?: ReactNode; padding?: string; }
export function Card({ children, title, action, padding = "24px" }: CardProps) {
  return (
    <div style={{ background: "#fff", borderRadius: 16, border: "1px solid #e8edf8", boxShadow: "0 2px 16px rgba(10,22,40,0.06)", overflow: "hidden" }}>
      {(title || action) && (
        <div style={{ padding: "16px 24px", borderBottom: "1px solid #f0f4ff", display: "flex", alignItems: "center", justifyContent: "space-between" }}>
          {title && <h3 style={{ fontFamily: "'Sora',sans-serif", fontSize: "0.9rem", fontWeight: 700, color: "#08112a" }}>{title}</h3>}
          {action}
        </div>
      )}
      <div style={{ padding }}>{children}</div>
    </div>
  );
}

/* ── Badge ───────────────────────────────────────────────── */
interface BadgeProps { children: ReactNode; color?: "blue" | "green" | "yellow" | "red" | "gray"; }
export function Badge({ children, color = "blue" }: BadgeProps) {
  const colors: Record<string, React.CSSProperties> = {
    blue:   { background: "#dbeafe", color: "#1e40af" },
    green:  { background: "#d1fae5", color: "#065f46" },
    yellow: { background: "#fef3c7", color: "#92400e" },
    red:    { background: "#fee2e2", color: "#991b1b" },
    gray:   { background: "#f1f5f9", color: "#475569" },
  };
  return <span style={{ padding: "3px 10px", borderRadius: 50, fontSize: "0.7rem", fontWeight: 700, ...colors[color] }}>{children}</span>;
}

/* ── Modal ───────────────────────────────────────────────── */
interface ModalProps { open: boolean; onClose: () => void; title: string; children: ReactNode; width?: number; }
export function Modal({ open, onClose, title, children, width = 560 }: ModalProps) {
  if (!open) return null;
  return (
    <div style={{ position: "fixed", inset: 0, zIndex: 1000, display: "flex", alignItems: "center", justifyContent: "center", padding: 24 }}
      onClick={e => { if (e.target === e.currentTarget) onClose(); }}>
      <div style={{ position: "absolute", inset: 0, background: "rgba(8,17,42,0.55)", backdropFilter: "blur(4px)" }} onClick={onClose} />
      <div style={{ position: "relative", background: "#fff", borderRadius: 20, width: "100%", maxWidth: width, boxShadow: "0 24px 80px rgba(0,0,0,0.25)", maxHeight: "90vh", display: "flex", flexDirection: "column" }}>
        <div style={{ padding: "20px 28px", borderBottom: "1px solid #f0f4ff", display: "flex", alignItems: "center", justifyContent: "space-between", flexShrink: 0 }}>
          <h3 style={{ fontFamily: "'Sora',sans-serif", fontSize: "1rem", fontWeight: 700, color: "#08112a" }}>{title}</h3>
          <button onClick={onClose} style={{ width: 32, height: 32, borderRadius: 8, border: "1px solid #e8edf8", background: "#f8faff", cursor: "pointer", display: "flex", alignItems: "center", justifyContent: "center", fontSize: "0.9rem" }}>✕</button>
        </div>
        <div style={{ padding: "24px 28px", overflowY: "auto", flex: 1 }}>{children}</div>
      </div>
    </div>
  );
}

/* ── File Drop Zone ──────────────────────────────────────── */
interface DropZoneProps { onFiles?: (files: FileList) => void; accept?: string; multiple?: boolean; label?: string; }
export function DropZone({ onFiles, accept, multiple = true, label = "Klik atau seret file ke sini" }: DropZoneProps) {
  const [dragging, setDragging] = useState(false);
  const inputRef = useRef<HTMLInputElement>(null);
  return (
    <div
      onClick={() => inputRef.current?.click()}
      onDragOver={e => { e.preventDefault(); setDragging(true); }}
      onDragLeave={() => setDragging(false)}
      onDrop={e => { e.preventDefault(); setDragging(false); if (e.dataTransfer.files.length) onFiles?.(e.dataTransfer.files); }}
      style={{ border: `2px dashed ${dragging ? "#2563eb" : "#c8d4ea"}`, borderRadius: 14, padding: "36px 24px", textAlign: "center", cursor: "pointer", background: dragging ? "#eff6ff" : "#fafbff", transition: "all .2s" }}
    >
      <div style={{ fontSize: "2.5rem", marginBottom: 12 }}>📁</div>
      <div style={{ fontWeight: 600, color: "#163360", fontSize: "0.9rem", marginBottom: 4 }}>{label}</div>
      <div style={{ fontSize: "0.75rem", color: "#6b7fa8" }}>Mendukung JPG, PNG, GIF, MP4, PDF · Maks 50MB</div>
      <input ref={inputRef} type="file" accept={accept} multiple={multiple} style={{ display: "none" }}
        onChange={e => { if (e.target.files?.length) onFiles?.(e.target.files); }} />
    </div>
  );
}

/* ── Table ───────────────────────────────────────────────── */
interface Column { key: string; label: string; width?: number; render?: (row: Record<string, unknown>) => ReactNode; }
interface TableProps { columns: Column[]; data: Record<string, unknown>[]; }
export function Table({ columns, data }: TableProps) {
  return (
    <div style={{ overflowX: "auto" }}>
      <table style={{ width: "100%", borderCollapse: "collapse", fontSize: "0.83rem" }}>
        <thead>
          <tr style={{ background: "#f8faff", borderBottom: "1px solid #e8edf8" }}>
            {columns.map(c => (
              <th key={c.key} style={{ padding: "11px 16px", textAlign: "left", fontWeight: 700, color: "#374a7a", fontSize: "0.75rem", textTransform: "uppercase", letterSpacing: "0.5px", whiteSpace: "nowrap", width: c.width }}>
                {c.label}
              </th>
            ))}
          </tr>
        </thead>
        <tbody>
          {data.map((row, i) => (
            <tr key={i} style={{ borderBottom: "1px solid #f0f4ff", transition: "background .15s" }}
              onMouseEnter={e => (e.currentTarget as HTMLElement).style.background = "#fafbff"}
              onMouseLeave={e => (e.currentTarget as HTMLElement).style.background = "transparent"}>
              {columns.map(c => (
                <td key={c.key} style={{ padding: "13px 16px", color: "#2d3f6b", verticalAlign: "middle" }}>
                  {c.render ? c.render(row) : String(row[c.key] ?? "")}
                </td>
              ))}
            </tr>
          ))}
        </tbody>
      </table>
      {data.length === 0 && (
        <div style={{ textAlign: "center", padding: "48px 24px", color: "#6b7fa8" }}>
          <div style={{ fontSize: "3rem", marginBottom: 12 }}>📭</div>
          <div style={{ fontWeight: 600 }}>Belum ada data</div>
        </div>
      )}
    </div>
  );
}

/* ── Search Bar ──────────────────────────────────────────── */
interface SearchBarProps { placeholder?: string; value?: string; onChange?: (v: string) => void; }
export function SearchBar({ placeholder = "Cari...", value, onChange }: SearchBarProps) {
  return (
    <div style={{ display: "flex", alignItems: "center", gap: 8, background: "#f8faff", border: "1.5px solid #e8edf8", borderRadius: 10, padding: "8px 14px", flex: 1, maxWidth: 340 }}>
      <span style={{ fontSize: "0.9rem" }}>🔍</span>
      <input type="text" placeholder={placeholder} value={value} onChange={e => onChange?.(e.target.value)}
        style={{ background: "none", border: "none", outline: "none", fontSize: "0.83rem", color: "#0b1a38", width: "100%" }} />
    </div>
  );
}
