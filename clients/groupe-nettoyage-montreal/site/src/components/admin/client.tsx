"use client";
import { useFormStatus } from "react-dom";
import { useRef, useState, useTransition, type ReactNode } from "react";
import { usePathname, useRouter } from "next/navigation";
import Link from "next/link";
import { I } from "@/components/Icons";

export function SubmitButton({ children, className = "btn btn-primary", pending: pendingLabel = "…" }: { children: ReactNode; className?: string; pending?: string }) {
  const { pending } = useFormStatus();
  return <button type="submit" disabled={pending} className={`${className} !min-h-[42px] !py-2`}>{pending ? pendingLabel : children}</button>;
}
/** A one-click server action with an optional confirmation, for status changes. */
export function ActionButton({ action, children, className = "btn btn-ghost", confirm: msg }: { action: () => Promise<unknown>; children: ReactNode; className?: string; confirm?: string }) {
  const [pending, start] = useTransition(); const router = useRouter();
  return <button type="button" disabled={pending} className={`${className} !min-h-[38px] !px-3.5 !py-1.5 !text-[13px]`} onClick={() => { if (msg && !window.confirm(msg)) return; start(async () => { await action(); router.refresh(); }); }}>{pending ? "…" : children}</button>;
}
export function NavLink({ href, icon, children, exact = false }: { href: string; icon: keyof typeof I; children: ReactNode; exact?: boolean }) {
  const p = usePathname(); const Icon = I[icon]; const active = exact ? p === href : p === href || p.startsWith(href + "/");
  return <Link href={href} className={`flex items-center gap-3 rounded-xl px-3 py-2.5 text-[14px] font-medium transition-colors ${active ? "bg-white/10 text-white" : "text-white/70 hover:bg-white/5 hover:text-white"}`}><Icon width={18} height={18} className={active ? "text-amber-400" : ""} />{children}</Link>;
}
export function MobileNav({ children }: { children: ReactNode }) {
  const [open, setOpen] = useState(false);
  return (<>
    <button type="button" className="flex h-10 w-10 items-center justify-center rounded-full bg-white/10 text-white lg:hidden" aria-label="Menu" onClick={() => setOpen(!open)}>{open ? <I.x width={20} height={20} /> : <I.menu width={20} height={20} />}</button>
    {open && <div className="fixed inset-0 z-40 bg-navy-950/95 p-5 pt-20 lg:hidden" onClick={() => setOpen(false)}>{children}</div>}
  </>);
}
export function CopyButton({ text, label = "Copier" }: { text: string; label?: string }) {
  const [ok, setOk] = useState(false);
  return <button type="button" className="chip !py-1.5 !text-[12.5px]" onClick={async () => { try { await navigator.clipboard.writeText(text); setOk(true); setTimeout(() => setOk(false), 1500); } catch {} }}>{ok ? "Copié ✓" : label}</button>;
}
export function Toggle({ checked, action, label }: { checked: boolean; action: () => Promise<unknown>; label: string }) {
  const [pending, start] = useTransition(); const router = useRouter(); const [local, setLocal] = useState(checked);
  return (
    <button type="button" disabled={pending} onClick={() => { setLocal(!local); start(async () => { await action(); router.refresh(); }); }} className={`flex w-full items-center gap-3 rounded-xl border px-4 py-3 text-left text-[15px] transition-colors ${local ? "border-leaf/40 bg-leaf/10 text-navy-950" : "border-line bg-white text-ink-700 hover:border-navy-900"}`}>
      <span className={`flex h-6 w-6 shrink-0 items-center justify-center rounded-full border-2 ${local ? "border-leaf bg-leaf text-white" : "border-line"}`}>{local && <I.check width={14} height={14} strokeWidth={3} />}</span>{label}
    </button>
  );
}
/** Uploads photos then calls the server action with the returned URL, one per file. */
export function PhotoUpload({ onUploaded }: { onUploaded: (url: string) => Promise<unknown> }) {
  const ref = useRef<HTMLInputElement>(null); const [busy, setBusy] = useState(false); const [err, setErr] = useState(""); const router = useRouter();
  return (
    <div>
      <input ref={ref} type="file" accept="image/*" capture="environment" multiple className="hidden" onChange={async (e) => {
        const files = Array.from(e.target.files ?? []); if (!files.length) return; setBusy(true); setErr("");
        try { for (const f of files) { const fd = new FormData(); fd.append("file", f); const r = await fetch("/api/admin/upload", { method: "POST", body: fd }); const j = await r.json(); if (!r.ok) throw new Error(j.error ?? "upload"); await onUploaded(j.url); } router.refresh(); }
        catch (x) { setErr(String((x as Error).message)); } finally { setBusy(false); if (ref.current) ref.current.value = ""; }
      }} />
      <button type="button" className="btn btn-dark !min-h-[42px] !py-2" disabled={busy} onClick={() => ref.current?.click()}><I.camera width={18} height={18} />{busy ? "Téléversement…" : "Ajouter des photos"}</button>
      {err && <p className="mt-2 text-[13px] text-red-700">{err}</p>}
    </div>
  );
}
export function PrintButton() { return <button type="button" className="btn btn-dark !min-h-[42px] !py-2 print:hidden" onClick={() => window.print()}>Imprimer / PDF</button>; }
export function SearchBox({ placeholder }: { placeholder: string }) {
  const router = useRouter(); const p = usePathname();
  return <input type="search" placeholder={placeholder} className="field !min-h-[42px] max-w-xs !py-2" defaultValue={typeof window !== "undefined" ? new URLSearchParams(window.location.search).get("q") ?? "" : ""} onChange={(e) => { const v = e.target.value; const t = setTimeout(() => router.replace(v ? `${p}?q=${encodeURIComponent(v)}` : p), 250); return () => clearTimeout(t); }} />;
}
