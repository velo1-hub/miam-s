import Link from "next/link";
import { notFound } from "next/navigation";
import { getDB } from "@/lib/db";
import { requireSession } from "@/lib/ops/session";
import { addDays, fmtDate, fmtDateTime, todayISO } from "@/lib/ops/core";
import { STAGES } from "@/lib/ops/pipeline";
import { maps } from "@/lib/ops/queries";
import { SERVICES } from "@/content/services";
import { nextAvailableDays } from "@/lib/availability";
import { Badge, Card, Field, Input, KV, PageHeader, Select, Textarea, Timeline } from "@/components/admin/ui";
import { SubmitButton } from "@/components/admin/client";
import { addNote, convertLeadForm, scheduleWalkthroughForm, updateLeadForm } from "../../actions";

export const dynamic = "force-dynamic";

export default async function LeadPage({ params }: { params: Promise<{ id: string }> }) {
  await requireSession(["owner", "manager"]); const { id } = await params; const db = getDB(); const l = await db.table("leads").get(id); if (!l) notFound();
  const m = await maps(db); const meta = (l.meta ?? {}) as Record<string, unknown>;
  const [notes, events, bookings, quotes, days] = await Promise.all([db.table("notes").list({ where: { entity_type: "lead", entity_id: id } as never, orderBy: "created_at", desc: true }), db.table("events").list({ where: { entity_type: "lead", entity_id: id } as never, orderBy: "created_at", desc: true }), db.table("bookings").list({ where: { lead_id: id } as never }), db.table("quotes").list({ where: { lead_id: id } as never }), nextAvailableDays(db, 5)]);
  const client = l.client_id ? m.client[l.client_id] : null;
  return (
    <>
      <PageHeader back={{ href: "/admin/pipeline", label: "Pipeline" }} eyebrow={`Demande du ${fmtDate(l.created_at, { day: "numeric", month: "long" })} · ${l.source ?? l.type}`} title={l.company || l.name} sub={l.company ? `${l.name} · ${l.email}${l.phone ? " · " + l.phone : ""}` : `${l.email}${l.phone ? " · " + l.phone : ""}`}
        actions={<><Badge status={l.status} />{client ? <Link href={`/admin/clients/${client.id}`} className="btn btn-dark !min-h-[42px] !py-2">Fiche client</Link> : null}<a href={`tel:${l.phone ?? ""}`} className="btn btn-ghost !min-h-[42px] !py-2">Appeler</a><a href={`mailto:${l.email}`} className="btn btn-ghost !min-h-[42px] !py-2">Courriel</a></>} />
      <div className="grid gap-6 xl:grid-cols-[1.2fr_1fr]">
        <div className="space-y-6">
          <Card title="La demande">
            <p className="whitespace-pre-wrap text-[15px] text-navy-950">{l.message || "—"}</p>
            <div className="mt-4"><KV items={[["Service", m.serviceName(l.service ?? "")], ["Superficie", meta.sqft ? `${meta.sqft} pi²` : "—"], ["Fréquence", String(meta.frequency ?? "—")], ["Horaire", String(meta.when ?? meta.schedule ?? "—")], ["Début souhaité", String(meta.start ?? "—")], ["Adresse", String(meta.address ?? "—")], ["Langue", l.locale.toUpperCase()], ["Unités", String(meta.units ?? "—")]]} /></div>
          </Card>
          <Card title="Suivi">
            <form action={updateLeadForm} className="grid gap-4 sm:grid-cols-2"><input type="hidden" name="id" value={id} />
              <Field label="Étape"><Select name="status" defaultValue={l.status}>{STAGES.map((s) => <option key={s.id} value={s.id}>{s.label}</option>)}</Select></Field>
              <Field label="Responsable"><Select name="assigned_to" defaultValue={l.assigned_to ?? ""}><option value="">—</option>{m.staff.filter((x) => x.role !== "cleaner").map((x) => <option key={x.id} value={x.id}>{x.name}</option>)}</Select></Field>
              <Field label="Entreprise"><Input name="company" defaultValue={l.company ?? ""} /></Field>
              <Field label="Téléphone"><Input name="phone" defaultValue={l.phone ?? ""} /></Field>
              <Field label="Service"><Select name="service" defaultValue={l.service ?? "office"}>{SERVICES.map((s) => <option key={s.id} value={s.id}>{s.name.fr}</option>)}</Select></Field>
              <Field label="Valeur estimée ($ / mois, interne)"><Input type="number" name="value_monthly" step="1" defaultValue={l.value_monthly ?? ""} /></Field>
              <Field label="Prochaine action"><Input name="next_action" defaultValue={l.next_action ?? ""} placeholder="Ex. : rappeler, proposer deux créneaux" /></Field>
              <Field label="Échéance"><Input type="date" name="next_action_at" defaultValue={l.next_action_at?.slice(0, 10) ?? ""} /></Field>
              <Field label="Raison si perdu" className="sm:col-span-2"><Input name="lost_reason" defaultValue={l.lost_reason ?? ""} /></Field>
              <div className="sm:col-span-2"><SubmitButton className="btn btn-dark">Enregistrer</SubmitButton></div>
            </form>
          </Card>
          <Card title="Notes">
            <form action={addNote} className="flex gap-2"><input type="hidden" name="entity_type" value="lead" /><input type="hidden" name="entity_id" value={id} /><input type="hidden" name="path" value={`/admin/pipeline/${id}`} /><Input name="body" placeholder="Compte rendu d'appel, objections, décideur…" required /><SubmitButton className="btn btn-dark">Ajouter</SubmitButton></form>
            <ul className="mt-4 space-y-3">{notes.map((n) => <li key={n.id} className="rounded-xl bg-sand-50 p-3 text-[14px]"><p className="whitespace-pre-wrap text-navy-950">{n.body}</p><p className="mt-1 text-[12px] text-ink-500">{n.author} · {fmtDateTime(n.created_at)}</p></li>)}</ul>
          </Card>
        </div>
        <div className="space-y-6">
          {!client && (
            <Card title="Convertir en client">
              <p className="mb-3 text-[13.5px] text-ink-600">Crée la fiche client et son premier site. La soumission se prépare ensuite depuis la fiche.</p>
              <form action={convertLeadForm} className="space-y-3"><input type="hidden" name="id" value={id} />
                <Field label="Nom du site"><Input name="site_name" defaultValue={l.company ? `${l.company} · siège` : "Siège"} /></Field>
                <Field label="Adresse des locaux"><Input name="address" defaultValue={String(meta.address ?? "")} required /></Field>
                <div className="grid grid-cols-2 gap-3"><Field label="Service"><Select name="service" defaultValue={l.service ?? "office"}>{SERVICES.map((s) => <option key={s.id} value={s.id}>{s.name.fr}</option>)}</Select></Field><Field label="Superficie (pi²)"><Input type="number" name="sqft" defaultValue={String(meta.sqft ?? "")} /></Field></div>
                <SubmitButton>Créer le client</SubmitButton>
              </form>
            </Card>
          )}
          {client && <Card title="Soumissions"><ul className="space-y-2 text-[14px]">{quotes.map((q) => <li key={q.id} className="flex items-center justify-between"><Link href={`/admin/soumissions/${q.id}`} className="font-semibold text-navy-900 underline">{q.number}</Link><Badge status={q.status} /></li>)}</ul><Link href={`/admin/soumissions/nouvelle?client=${client.id}&lead=${id}`} className="btn btn-primary mt-4 w-full !min-h-[42px] !py-2">Nouvelle soumission</Link></Card>}
          <Card title="Visite d'évaluation">
            {bookings.filter((b) => b.status === "confirmed").map((b) => <div key={b.id} className="mb-3 rounded-xl bg-teal-100/50 p-3 text-[14px]"><p className="font-semibold text-navy-950">{fmtDate(b.date, { weekday: "long", day: "numeric", month: "long" })} à {b.slot_start}</p><p className="text-ink-700">{b.address} · {b.ref}</p><Link href="/admin/visites" className="text-[13px] font-semibold text-amber-ink">Gérer →</Link></div>)}
            <form action={scheduleWalkthroughForm} className="space-y-3"><input type="hidden" name="id" value={id} />
              <Field label="Adresse à visiter"><Input name="address" defaultValue={String(meta.address ?? "")} required /></Field>
              <div className="grid grid-cols-2 gap-3"><Field label="Date"><Select name="date" defaultValue={days[0]?.date}>{days.map((d) => <option key={d.date} value={d.date}>{fmtDate(d.date, { weekday: "short", day: "numeric", month: "short" })}</option>)}</Select></Field><Field label="Heure"><Select name="slot" defaultValue="11:00">{["09:00", "11:00", "14:00", "16:00", "18:00"].map((t) => <option key={t}>{t}</option>)}</Select></Field></div>
              <SubmitButton className="btn btn-dark">Planifier la visite</SubmitButton>
              <p className="text-[12px] text-ink-500">Prochain jour libre : {days[0] ? fmtDate(days[0].date) : "—"} · demain au plus tôt ({addDays(todayISO(), 1)}).</p>
            </form>
          </Card>
          <Card title="Historique"><Timeline items={events.map((e) => ({ at: fmtDateTime(e.created_at), title: e.summary, by: e.actor }))} /></Card>
        </div>
      </div>
    </>
  );
}
