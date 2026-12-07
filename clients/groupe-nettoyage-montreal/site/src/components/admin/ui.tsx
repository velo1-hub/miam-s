import Link from "next/link";
import type { ReactNode } from "react";
import { I } from "@/components/Icons";

/* ---------- Page scaffolding ---------- */
export function PageHeader({ title, sub, eyebrow, actions, back }: { title: string; sub?: string; eyebrow?: string; actions?: ReactNode; back?: { href: string; label: string } }) {
  return (
    <div className="mb-6 flex flex-wrap items-end justify-between gap-4">
      <div className="min-w-0">
        {back && <Link href={back.href} className="mb-2 inline-flex items-center gap-1 text-[13px] font-medium text-ink-500 hover:text-navy-900"><I.arrow width={14} height={14} className="rotate-180" />{back.label}</Link>}
        {eyebrow && <p className="eyebrow">{eyebrow}</p>}
        <h1 className="font-display text-[26px] font-semibold tracking-tight text-navy-950 sm:text-[30px]">{title}</h1>
        {sub && <p className="mt-1 max-w-2xl text-[14.5px] text-ink-600">{sub}</p>}
      </div>
      {actions && <div className="flex flex-wrap gap-2">{actions}</div>}
    </div>
  );
}
export function Card({ children, className = "", title, action, pad = true }: { children: ReactNode; className?: string; title?: string; action?: ReactNode; pad?: boolean }) {
  return (
    <section className={`card overflow-hidden ${className}`}>
      {(title || action) && <header className="flex items-center justify-between gap-3 border-b border-line px-5 py-3.5"><h2 className="text-[13px] font-semibold uppercase tracking-wider text-ink-500">{title}</h2>{action}</header>}
      <div className={pad ? "p-5" : ""}>{children}</div>
    </section>
  );
}
export function Stat({ label, value, hint, tone = "navy", href }: { label: string; value: string | number; hint?: string; tone?: "navy" | "amber" | "teal" | "coral"; href?: string }) {
  const ring = { navy: "bg-navy-950 text-white", amber: "bg-amber-500 text-navy-950", teal: "bg-teal-100 text-teal-600", coral: "bg-coral/15 text-coral" }[tone];
  const body = (
    <div className="card flex h-full flex-col justify-between p-5 transition-shadow hover:shadow-lift">
      <div className="flex items-start justify-between gap-3"><p className="text-[13px] font-medium text-ink-600">{label}</p><span className={`h-2.5 w-2.5 rounded-full ${ring}`} /></div>
      <p className="mt-3 font-display text-[32px] font-semibold leading-none tracking-tight text-navy-950">{value}</p>
      {hint && <p className="mt-2 text-[12.5px] text-ink-500">{hint}</p>}
    </div>
  );
  return href ? <Link href={href} className="block h-full">{body}</Link> : body;
}
export function Empty({ title, sub, action }: { title: string; sub?: string; action?: ReactNode }) {
  return <div className="flex flex-col items-center justify-center rounded-2xl border border-dashed border-line px-6 py-12 text-center"><p className="text-[15px] font-semibold text-navy-950">{title}</p>{sub && <p className="mt-1 max-w-sm text-[13.5px] text-ink-500">{sub}</p>}{action && <div className="mt-4">{action}</div>}</div>;
}

/* ---------- Status badges ---------- */
const TONES: Record<string, string> = {
  new: "bg-amber-500/15 text-amber-ink", contacted: "bg-navy-900/10 text-navy-900", walkthrough: "bg-teal-100 text-teal-600", quoted: "bg-navy-950 text-white", won: "bg-leaf/15 text-leaf", lost: "bg-line text-ink-600",
  prospect: "bg-amber-500/15 text-amber-ink", active: "bg-leaf/15 text-leaf", paused: "bg-line text-ink-600", churned: "bg-coral/15 text-coral", ended: "bg-line text-ink-600",
  draft: "bg-line text-ink-600", sent: "bg-navy-900/10 text-navy-900", accepted: "bg-leaf/15 text-leaf", declined: "bg-coral/15 text-coral", expired: "bg-line text-ink-600",
  scheduled: "bg-navy-900/10 text-navy-900", in_progress: "bg-amber-500/20 text-amber-ink", done: "bg-leaf/15 text-leaf", missed: "bg-coral/15 text-coral", cancelled: "bg-line text-ink-600",
  paid: "bg-leaf/15 text-leaf", overdue: "bg-coral/15 text-coral", void: "bg-line text-ink-600",
  open: "bg-coral/15 text-coral", fixed: "bg-leaf/15 text-leaf", credited: "bg-teal-100 text-teal-600", dismissed: "bg-line text-ink-600",
  confirmed: "bg-navy-900/10 text-navy-900", completed: "bg-leaf/15 text-leaf", no_show: "bg-coral/15 text-coral",
  owner: "bg-navy-950 text-white", manager: "bg-teal-100 text-teal-600", cleaner: "bg-sand-100 text-ink-700",
};
export const LABELS: Record<string, string> = {
  new: "Nouveau", contacted: "Contacté", walkthrough: "Visite planifiée", quoted: "Soumission envoyée", won: "Gagné", lost: "Perdu",
  prospect: "Prospect", active: "Actif", paused: "En pause", churned: "Parti", ended: "Terminé",
  draft: "Brouillon", sent: "Envoyée", accepted: "Acceptée", declined: "Refusée", expired: "Expirée",
  scheduled: "Planifié", in_progress: "En cours", done: "Effectué", missed: "Manqué", cancelled: "Annulé",
  paid: "Payée", overdue: "En retard", void: "Annulée",
  open: "Ouvert", fixed: "Corrigé", credited: "Crédité", dismissed: "Classé",
  confirmed: "Confirmée", completed: "Effectuée", no_show: "Absent",
  owner: "Propriétaire", manager: "Gestionnaire", cleaner: "Préposé(e)",
  per_visit: "Au passage", monthly: "Forfait mensuel",
};
export function Badge({ status, children }: { status: string; children?: ReactNode }) {
  return <span className={`inline-flex items-center whitespace-nowrap rounded-full px-2.5 py-1 text-[11.5px] font-semibold ${TONES[status] ?? "bg-line text-ink-600"}`}>{children ?? LABELS[status] ?? status}</span>;
}

/* ---------- Tables ---------- */
export function Table({ head, children, dense = false }: { head: string[]; children: ReactNode; dense?: boolean }) {
  return (
    <div className="overflow-x-auto">
      <table className={`w-full text-left ${dense ? "text-[13px]" : "text-[13.5px]"}`}>
        <thead className="bg-sand-50 text-[11.5px] uppercase tracking-wider text-ink-500"><tr>{head.map((h, i) => <th key={i} className="px-4 py-2.5 font-semibold">{h}</th>)}</tr></thead>
        <tbody className="divide-y divide-line">{children}</tbody>
      </table>
    </div>
  );
}
export const Td = ({ children, className = "" }: { children: ReactNode; className?: string }) => <td className={`px-4 py-3 align-top ${className}`}>{children}</td>;

/* ---------- Forms ---------- */
export function Field({ label, children, hint, className = "" }: { label: string; children: ReactNode; hint?: string; className?: string }) {
  return <label className={`block ${className}`}><span className="label">{label}</span>{children}{hint && <span className="mt-1 block text-[12px] text-ink-500">{hint}</span>}</label>;
}
export const Input = (p: React.InputHTMLAttributes<HTMLInputElement>) => <input {...p} className={`field !min-h-[42px] !py-2 ${p.className ?? ""}`} />;
export const Select = (p: React.SelectHTMLAttributes<HTMLSelectElement>) => <select {...p} className={`field !min-h-[42px] !py-2 ${p.className ?? ""}`} />;
export const Textarea = (p: React.TextareaHTMLAttributes<HTMLTextAreaElement>) => <textarea {...p} className={`field ${p.className ?? ""}`} />;
export function KV({ items }: { items: [string, ReactNode][] }) {
  return <dl className="grid gap-x-6 gap-y-3 text-[14px] sm:grid-cols-2">{items.map(([k, v]) => <div key={k}><dt className="text-[12px] font-medium uppercase tracking-wider text-ink-500">{k}</dt><dd className="mt-0.5 text-navy-950">{v || "—"}</dd></div>)}</dl>;
}
export function Timeline({ items }: { items: { at: string; title: string; by?: string }[] }) {
  if (!items.length) return <p className="text-[13.5px] text-ink-500">Aucune activité pour l'instant.</p>;
  return <ol className="space-y-3">{items.map((e, i) => <li key={i} className="flex gap-3 text-[13.5px]"><span className="mt-1.5 h-2 w-2 shrink-0 rounded-full bg-amber-500" /><div><p className="text-navy-950">{e.title}</p><p className="text-[12px] text-ink-500">{e.at}{e.by ? ` · ${e.by}` : ""}</p></div></li>)}</ol>;
}
