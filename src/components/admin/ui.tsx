"use client";
import { useEffect, useRef, useState } from "react";
import { Loader2 } from "lucide-react";

// Small, consistent building blocks for the dashboard screens.

export const inputCls = "w-full rounded-sm border border-line bg-white px-3 py-2.5 outline-none transition-colors focus:border-brand disabled:bg-paper";

export function Field({ label, hint, children, className = "" }: { label: string; hint?: string; children: React.ReactNode; className?: string }) {
  return (
    <label className={`block ${className}`}>
      <span className="mb-1 block text-[.95rem] font-medium">{label}</span>
      {children}
      {hint && <span className="mt-1 block text-[.85rem] text-ink-2">{hint}</span>}
    </label>
  );
}

export function Btn({ kind = "primary", busy, children, className = "", ...p }: React.ButtonHTMLAttributes<HTMLButtonElement> & { kind?: "primary" | "line" | "danger" | "quiet"; busy?: boolean }) {
  const k = {
    primary: "bg-brand text-white hover:bg-brand-2",
    line: "border border-line bg-white text-ink hover:border-brand",
    danger: "bg-action text-white hover:bg-action-2",
    quiet: "text-brand hover:bg-paper",
  }[kind];
  return (
    <button {...p} disabled={p.disabled || busy} className={`inline-flex items-center justify-center gap-2 rounded-sm px-4 py-2.5 text-[.95rem] font-semibold leading-none transition-colors disabled:opacity-50 ${k} ${className}`}>
      {busy && <Loader2 aria-hidden size={16} className="animate-spin" />}
      {children}
    </button>
  );
}

/** Two-step delete: the first click asks, the second click deletes. */
export function DeleteButton({ onDelete, label = "Delete" }: { onDelete: () => Promise<void>; label?: string }) {
  const [asking, setAsking] = useState(false);
  const [busy, setBusy] = useState(false);
  if (!asking) return <Btn kind="quiet" className="!text-action" onClick={() => setAsking(true)}>{label}</Btn>;
  return (
    <span className="inline-flex items-center gap-1">
      <Btn kind="danger" busy={busy} onClick={async () => { setBusy(true); try { await onDelete(); } finally { setBusy(false); setAsking(false); } }}>Confirm {label.toLowerCase()}</Btn>
      <Btn kind="quiet" onClick={() => setAsking(false)}>Cancel</Btn>
    </span>
  );
}

export function Panel({ title, actions, children }: { title?: string; actions?: React.ReactNode; children: React.ReactNode }) {
  return (
    <section className="rounded-sm border border-line bg-white">
      {(title || actions) && (
        <header className="flex flex-wrap items-center justify-between gap-3 border-b border-line px-5 py-3.5">
          {title && <h2 className="text-[1.15rem]">{title}</h2>}
          {actions}
        </header>
      )}
      <div className="p-5">{children}</div>
    </section>
  );
}

export function PageTitle({ title, intro }: { title: string; intro?: string }) {
  return (
    <div className="mb-6">
      <h1 className="text-[1.9rem]">{title}</h1>
      {intro && <p className="mt-1 max-w-[70ch] text-ink-2">{intro}</p>}
    </div>
  );
}

export function Notice({ kind = "info", children }: { kind?: "info" | "error" | "ok"; children: React.ReactNode }) {
  const c = { info: "border-line bg-paper", error: "border-action/40 bg-action/5 text-action-2", ok: "border-[#15803d]/40 bg-[#15803d]/5 text-[#166534]" }[kind];
  return <p role={kind === "error" ? "alert" : "status"} className={`rounded-sm border px-4 py-3 ${c}`}>{children}</p>;
}

export function Empty({ children }: { children: React.ReactNode }) {
  return <p className="rounded-sm border border-dashed border-line px-4 py-8 text-center text-ink-2">{children}</p>;
}

export const fmtDate = (v: unknown) => {
  const d = v && typeof v === "object" && "toDate" in v ? (v as { toDate: () => Date }).toDate() : v ? new Date(String(v)) : null;
  return d && !isNaN(+d) ? d.toLocaleString("en-IN", { day: "numeric", month: "short", year: "numeric", hour: "numeric", minute: "2-digit" }) : "";
};

/** Loads data once and again after `reload()`. Returns null while loading, `fallback` on error. */
export function useLoad<T>(fn: () => Promise<T>, fallback: T): [T | null, () => void] {
  const [state, setState] = useState<{ v: number; data: T | null }>({ v: 0, data: null });
  const [version, setVersion] = useState(0);
  const fnRef = useRef(fn);
  useEffect(() => { fnRef.current = fn; });
  useEffect(() => {
    let live = true;
    fnRef.current().then((d) => live && setState({ v: version, data: d }), () => live && setState({ v: version, data: fallback }));
    return () => { live = false; };
    // eslint-disable-next-line react-hooks/exhaustive-deps -- fallback is a constant
  }, [version]);
  return [state.data, () => setVersion((x) => x + 1)];
}
