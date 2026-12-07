"use client";
import { useMemo, useState } from "react";
import type { Client, Quote, Site, Staff } from "@/lib/db/types";
import { SERVICES } from "@/content/services";
import { Field, Input, Select, Textarea } from "./ui";
import { SubmitButton } from "./client";

const DAYS = ["Dim", "Lun", "Mar", "Mer", "Jeu", "Ven", "Sam"];
const money = (n: number) => new Intl.NumberFormat("fr-CA", { style: "currency", currency: "CAD" }).format(n);
const defaultTasks = (service: string) => SERVICES.find((s) => s.id === service)?.included.fr.slice(0, 8) ?? [];

/** Quote and agreement builder: schedule, pricing (internal), task list. Live monthly computation. */
export function QuoteForm({ action, clients, sites, staff, initial, mode, defaults, submitLabel }: { action: (fd: FormData) => Promise<void>; clients: Client[]; sites: Site[]; staff?: Staff[]; initial?: Partial<Omit<Quote, "status">> & { staff_ids?: string[]; start_date?: string; end_date?: string | null; status?: string }; mode: "quote" | "contract"; defaults: { start_time: string; valid_until: string }; submitLabel: string }) {
  const [clientId, setClientId] = useState(initial?.client_id ?? clients[0]?.id ?? "");
  const mySites = useMemo(() => sites.filter((s) => s.client_id === clientId), [sites, clientId]);
  const [siteId, setSiteId] = useState(initial?.site_id ?? mySites[0]?.id ?? "");
  const site = sites.find((s) => s.id === (mySites.some((x) => x.id === siteId) ? siteId : mySites[0]?.id));
  const [service, setService] = useState(initial?.service ?? site?.service ?? "office");
  const [days, setDays] = useState<number[]>(initial?.days ?? [1, 2, 3, 4, 5]);
  const [perVisit, setPerVisit] = useState(initial?.per_visit ?? 0);
  const [billing, setBilling] = useState<"monthly" | "per_visit">(initial?.billing ?? "monthly");
  const [monthlyOverride, setMonthlyOverride] = useState<string>(initial?.monthly ? String(initial.monthly) : "");
  const [tasks, setTasks] = useState((initial?.tasks ?? defaultTasks(service)).join("\n"));
  const vpm = Math.round((days.length * 52) / 12 * 10) / 10; const monthly = monthlyOverride ? Number(monthlyOverride) : Math.round(perVisit * vpm * 100) / 100;
  const toggle = (d: number) => setDays((x) => (x.includes(d) ? x.filter((y) => y !== d) : [...x, d].sort()));
  return (
    <form action={action} className="grid gap-6 xl:grid-cols-[1.3fr_1fr]">
      {initial?.id && <input type="hidden" name="id" value={initial.id} />}{initial?.lead_id && <input type="hidden" name="lead_id" value={initial.lead_id} />}
      <div className="space-y-6">
        <section className="card p-5"><h2 className="mb-4 text-[13px] font-semibold uppercase tracking-wider text-ink-500">Client et site</h2>
          <div className="grid gap-4 sm:grid-cols-2">
            <Field label="Client"><Select name="client_id" value={clientId} onChange={(e) => { setClientId(e.target.value); const first = sites.find((s) => s.client_id === e.target.value); if (first) { setSiteId(first.id); setService(first.service); } }} disabled={!!initial?.id}>{clients.map((c) => <option key={c.id} value={c.id}>{c.name}</option>)}</Select>{initial?.id && <input type="hidden" name="client_id" value={clientId} />}</Field>
            <Field label="Site"><Select name="site_id" value={site?.id ?? ""} onChange={(e) => { setSiteId(e.target.value); const s = sites.find((x) => x.id === e.target.value); if (s) { setService(s.service); setTasks(defaultTasks(s.service).join("\n")); } }}>{mySites.map((s) => <option key={s.id} value={s.id}>{s.name} · {s.address}</option>)}</Select></Field>
            <Field label="Service"><Select name="service" value={service} onChange={(e) => { setService(e.target.value); setTasks(defaultTasks(e.target.value).join("\n")); }}>{SERVICES.map((s) => <option key={s.id} value={s.id}>{s.name.fr}</option>)}</Select></Field>
            {mode === "contract" && <Field label="Statut"><Select name="status" defaultValue={initial?.status ?? "active"}><option value="active">Active</option><option value="paused">En pause</option><option value="ended">Terminée</option></Select></Field>}
          </div>
          {mySites.length === 0 && <p className="mt-3 text-[13px] text-coral">Ce client n'a aucun site. Ajoutez-en un dans sa fiche.</p>}
        </section>
        <section className="card p-5"><h2 className="mb-4 text-[13px] font-semibold uppercase tracking-wider text-ink-500">Horaire des passages</h2>
          <div className="flex flex-wrap gap-2">{DAYS.map((d, i) => <label key={d} className={`chip cursor-pointer ${days.includes(i) ? "chip-on" : ""}`}><input type="checkbox" name={`day_${i}`} checked={days.includes(i)} onChange={() => toggle(i)} className="hidden" />{d}</label>)}</div>
          <div className="mt-4 grid gap-4 sm:grid-cols-3">
            <Field label="Heure de début"><Input type="time" name="start_time" defaultValue={initial?.start_time ?? defaults.start_time} /></Field>
            <Field label="Durée par passage (h)"><Input type="number" name="duration_h" step="0.5" min="0.5" defaultValue={initial?.duration_h ?? 2} /></Field>
            <Field label="Libellé de fréquence"><Input name="frequency_label" placeholder={`${days.length} passages / semaine`} defaultValue={initial?.frequency_label ?? ""} /></Field>
            {mode === "contract" && <><Field label="Début"><Input type="date" name="start_date" defaultValue={initial?.start_date ?? new Date().toISOString().slice(0, 10)} /></Field><Field label="Fin (facultatif)"><Input type="date" name="end_date" defaultValue={initial?.end_date ?? ""} /></Field></>}
            {mode === "quote" && <Field label="Valide jusqu'au"><Input type="date" name="valid_until" defaultValue={initial?.valid_until ?? defaults.valid_until} /></Field>}
          </div>
          {mode === "contract" && staff && <div className="mt-4"><p className="label">Équipe attitrée</p><div className="flex flex-wrap gap-2">{staff.filter((x) => x.active && x.role !== "owner").map((x) => <label key={x.id} className="flex items-center gap-2 rounded-full border border-line px-3 py-1.5 text-[13px]"><input type="checkbox" name="staff_ids" value={x.id} defaultChecked={initial?.staff_ids?.includes(x.id)} className="accent-navy-900" /><span className="h-2.5 w-2.5 rounded-full" style={{ background: x.color }} />{x.name}</label>)}</div></div>}
        </section>
        <section className="card p-5"><h2 className="mb-4 text-[13px] font-semibold uppercase tracking-wider text-ink-500">Liste des tâches à chaque passage</h2>
          <Textarea name="tasks" rows={9} value={tasks} onChange={(e) => setTasks(e.target.value)} /><p className="mt-2 text-[12px] text-ink-500">Une tâche par ligne. Cette liste devient la liste de vérification de l'équipe et figure sur le document envoyé au client.</p>
        </section>
        <section className="card p-5"><h2 className="mb-4 text-[13px] font-semibold uppercase tracking-wider text-ink-500">Notes</h2>
          <Field label="Conditions visibles par le client"><Textarea name="notes" rows={3} defaultValue={initial?.notes ?? "Produits, équipement et consommables de base inclus. Équipe attitrée, rapport photo à chaque passage, retour sous 24 h sans frais. Entente mensuelle, résiliable avec 30 jours de préavis."} /></Field>
          {mode === "quote" && <Field label="Notes internes" className="mt-3"><Textarea name="internal_notes" rows={2} defaultValue={initial?.internal_notes ?? ""} /></Field>}
        </section>
      </div>
      <aside className="space-y-6 xl:sticky xl:top-6 xl:self-start">
        <section className="rounded-2xl bg-navy-950 p-5 text-white"><h2 className="text-[13px] font-semibold uppercase tracking-wider text-white/60">Tarification (interne)</h2>
          <div className="mt-4 space-y-3">
            <Field label="Prix par passage ($, avant taxes)"><Input type="number" name="per_visit" step="0.01" min="0" value={perVisit || ""} onChange={(e) => setPerVisit(Number(e.target.value))} className="!bg-white !text-navy-950" required /></Field>
            <Field label="Mode de facturation"><Select name="billing" value={billing} onChange={(e) => setBilling(e.target.value as "monthly" | "per_visit")} className="!bg-white !text-navy-950"><option value="monthly">Forfait mensuel fixe</option><option value="per_visit">Au passage effectué</option></Select></Field>
            <Field label="Mensuel ($, laissez vide pour calculer)"><Input type="number" name="monthly" step="0.01" min="0" value={monthlyOverride} onChange={(e) => setMonthlyOverride(e.target.value)} placeholder={String(Math.round(perVisit * vpm))} className="!bg-white !text-navy-950" /></Field>
            <input type="hidden" name="visits_per_month" value={vpm} />
          </div>
          <dl className="mt-5 space-y-2 border-t border-white/10 pt-4 text-[14px]"><div className="flex justify-between"><dt className="text-white/70">Passages / mois</dt><dd className="font-semibold">{vpm}</dd></div><div className="flex justify-between"><dt className="text-white/70">Par passage</dt><dd className="font-semibold">{money(perVisit || 0)}</dd></div><div className="flex justify-between text-[17px]"><dt className="text-white/70">Mensuel avant taxes</dt><dd className="font-display font-semibold text-amber-400">{money(monthly || 0)}</dd></div><div className="flex justify-between text-[12.5px]"><dt className="text-white/50">Avec TPS + TVQ</dt><dd className="text-white/70">{money((monthly || 0) * 1.14975)}</dd></div></dl>
        </section>
        <SubmitButton className="btn btn-primary w-full">{submitLabel}</SubmitButton>
      </aside>
    </form>
  );
}
