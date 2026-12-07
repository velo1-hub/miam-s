import Link from "next/link";
import { notFound } from "next/navigation";
import { getDB } from "@/lib/db";
import { BIZ } from "@/content/business";
import { SERVICES } from "@/content/services";
import { addDays, fmtDate, fmtDateTime, getSettings, money, todayISO } from "@/lib/ops/core";
import { Logo } from "@/components/Logo";
import { Badge, Field, Input, Select, Textarea } from "@/components/admin/ui";
import { SubmitButton } from "@/components/admin/client";
import { acceptQuoteFromPortal, rateVisitForm, reportIssueForm } from "../actions";

export const dynamic = "force-dynamic";

export default async function Portal({ params }: { params: Promise<{ token: string }> }) {
  const { token } = await params; const db = getDB();
  const c = (await db.table("clients").list({ where: { portal_token: token } as never, limit: 1 }))[0]; if (!c || token.length < 12) notFound();
  const today = todayISO(); const set = await getSettings(db);
  const [sites, visits, invoices, issues, quotes, contracts] = await Promise.all([db.table("sites").list({ where: { client_id: c.id } }), db.table("visits").list({ where: { client_id: c.id }, orderBy: "date", desc: true, limit: 80 }), db.table("invoices").list({ where: { client_id: c.id }, orderBy: "period_start", desc: true }), db.table("issues").list({ where: { client_id: c.id }, orderBy: "reported_at", desc: true }), db.table("quotes").list({ where: { client_id: c.id }, orderBy: "created_at", desc: true }), db.table("contracts").list({ where: { client_id: c.id, status: "active" } })]);
  const site = Object.fromEntries(sites.map((s) => [s.id, s])); const svc = (id: string) => SERVICES.find((s) => s.id === id)?.name.fr ?? id;
  const upcoming = visits.filter((v) => v.date >= today && (v.status === "scheduled" || v.status === "in_progress")).sort((a, b) => a.date.localeCompare(b.date)).slice(0, 6);
  const reports = visits.filter((v) => v.status === "done").slice(0, 10);
  const pending = quotes.filter((q) => q.status === "sent"); const due = invoices.filter((i) => i.status === "sent" || i.status === "overdue");
  return (
    <div className="min-h-screen">
      <header className="bg-navy-950 text-white"><div className="mx-auto flex max-w-5xl items-center justify-between gap-4 px-5 py-5"><div className="flex items-center gap-3"><Logo light size={40} /><div><p className="font-display text-[15px] font-semibold">Groupe Nettoyage Montréal</p><p className="text-[12px] text-white/60">Portail client</p></div></div><div className="text-right"><p className="text-[15px] font-semibold">{c.name}</p><p className="text-[12px] text-white/60">{c.contact_name}</p></div></div></header>
      <main className="mx-auto max-w-5xl space-y-8 px-5 py-8">
        {pending.length > 0 && pending.map((q) => (
          <section key={q.id} className="rounded-2xl border-2 border-amber-500 bg-white p-6">
            <p className="eyebrow">Soumission {q.number} · valable jusqu'au {fmtDate(q.valid_until, { day: "numeric", month: "long" })}</p>
            <h2 className="mt-1 font-display text-[22px] font-semibold text-navy-950">{svc(q.service)} · {site[q.site_id]?.name}</h2>
            <p className="mt-2 text-[15px] text-ink-700">{q.frequency_label} à partir de {q.start_time}. {money(q.per_visit)} par passage, {money(q.monthly)} par mois avant taxes ({q.billing === "monthly" ? "forfait" : "facturé au passage"}).</p>
            <ul className="mt-3 grid gap-1 text-[14px] text-ink-700 sm:grid-cols-2">{q.tasks.map((t) => <li key={t}>• {t}</li>)}</ul>
            {q.notes && <p className="mt-3 text-[13.5px] text-ink-600">{q.notes}</p>}
            <form action={acceptQuoteFromPortal} className="mt-5 flex flex-wrap items-end gap-3"><input type="hidden" name="token" value={token} /><input type="hidden" name="id" value={q.id} /><Field label="Premier passage souhaité"><Input type="date" name="start_date" defaultValue={addDays(today, 3)} min={addDays(today, 1)} /></Field><SubmitButton>Accepter la soumission</SubmitButton><p className="text-[12.5px] text-ink-500">En acceptant, vous confirmez l'entente mensuelle décrite ci-dessus. Nous vous appelons pour les détails d'accès.</p></form>
          </section>
        ))}
        <div className="grid gap-6 md:grid-cols-3">
          <div className="card p-5"><p className="text-[12px] font-medium uppercase tracking-wider text-ink-500">Prochain passage</p><p className="mt-1 font-display text-[20px] font-semibold text-navy-950">{upcoming[0] ? `${fmtDate(upcoming[0].date, { weekday: "long", day: "numeric", month: "long" })} · ${upcoming[0].start}` : "—"}</p><p className="text-[13px] text-ink-500">{upcoming[0] ? site[upcoming[0].site_id]?.name : "Aucun passage planifié"}</p></div>
          <div className="card p-5"><p className="text-[12px] font-medium uppercase tracking-wider text-ink-500">Ententes actives</p><p className="mt-1 font-display text-[20px] font-semibold text-navy-950">{contracts.length}</p><p className="text-[13px] text-ink-500">{contracts.map((k) => site[k.site_id]?.name).filter(Boolean).join(", ") || "—"}</p></div>
          <div className="card p-5"><p className="text-[12px] font-medium uppercase tracking-wider text-ink-500">Factures à payer</p><p className="mt-1 font-display text-[20px] font-semibold text-navy-950">{money(due.reduce((a, i) => a + i.total, 0))}</p><p className="text-[13px] text-ink-500">{due.length ? `${due.length} facture(s)` : "Tout est à jour"}</p></div>
        </div>
        <section><h2 className="mb-3 font-display text-[20px] font-semibold text-navy-950">Prochains passages</h2>{upcoming.length === 0 ? <p className="text-[14px] text-ink-500">Aucun passage planifié pour l'instant.</p> : <ul className="card divide-y divide-line">{upcoming.map((v) => <li key={v.id} className="flex items-center justify-between gap-3 px-5 py-3 text-[14.5px]"><div><p className="font-semibold text-navy-950">{fmtDate(v.date, { weekday: "long", day: "numeric", month: "long" })} · {v.start}–{v.end}</p><p className="text-ink-500">{site[v.site_id]?.name} · {site[v.site_id]?.address}</p></div><Badge status={v.status} /></li>)}</ul>}</section>
        <section><h2 className="mb-3 font-display text-[20px] font-semibold text-navy-950">Rapports de passage</h2>
          {reports.length === 0 ? <p className="text-[14px] text-ink-500">Le premier rapport photo apparaîtra ici après le premier passage.</p> : <div className="space-y-4">{reports.map((v) => { const done = v.tasks.filter((t) => t.done).length; return (
            <article key={v.id} className="card p-5">
              <div className="flex flex-wrap items-start justify-between gap-3"><div><p className="text-[15px] font-semibold text-navy-950">{fmtDate(v.date, { weekday: "long", day: "numeric", month: "long" })} · {site[v.site_id]?.name}</p><p className="text-[13px] text-ink-500">{v.start}–{v.end} · {done}/{v.tasks.length} tâches cochées{v.completed_at ? ` · terminé à ${fmtDateTime(v.completed_at).split(" ").slice(-1)[0]}` : ""}</p></div>
                <form action={rateVisitForm} className="flex items-center gap-1"><input type="hidden" name="token" value={token} /><input type="hidden" name="visit_id" value={v.id} />{[1, 2, 3, 4, 5].map((n) => <button key={n} name="rating" value={n} className={`text-[20px] ${v.rating && n <= v.rating ? "text-amber-500" : "text-line"}`} aria-label={`${n} étoiles`}>★</button>)}</form></div>
              {v.photos.length > 0 && <div className="mt-3 grid grid-cols-3 gap-2 sm:grid-cols-6">{v.photos.map((p) => <a key={p.url} href={p.url} target="_blank" rel="noreferrer"><img src={p.url} alt="" className="aspect-square w-full rounded-lg object-cover" /></a>)}</div>}
              <details className="mt-3 text-[13.5px]"><summary className="cursor-pointer font-semibold text-amber-ink">Liste de vérification{v.notes ? " et notes" : ""}</summary><ul className="mt-2 grid gap-1 sm:grid-cols-2">{v.tasks.map((t) => <li key={t.label} className={t.done ? "text-navy-950" : "text-coral"}>{t.done ? "✔" : "✖"} {t.label}</li>)}</ul>{v.notes && <p className="mt-2 text-ink-700">{v.notes}</p>}</details>
              <details className="mt-2 text-[13.5px]"><summary className="cursor-pointer font-semibold text-ink-600">Un oubli sur ce passage? Signalez-le (correction sous 24 h, sans frais)</summary><form action={reportIssueForm} className="mt-3 space-y-2"><input type="hidden" name="token" value={token} /><input type="hidden" name="site_id" value={v.site_id} /><input type="hidden" name="visit_id" value={v.id} /><Input name="title" required placeholder="Ex. : plinthes de la salle d'attente" /><Textarea name="description" rows={2} placeholder="Précisions utiles" /><SubmitButton className="btn btn-dark">Envoyer</SubmitButton></form></details>
            </article>); })}</div>}
        </section>
        <div className="grid gap-6 md:grid-cols-2">
          <section><h2 className="mb-3 font-display text-[20px] font-semibold text-navy-950">Factures</h2>{invoices.length === 0 ? <p className="text-[14px] text-ink-500">Aucune facture.</p> : <ul className="card divide-y divide-line">{invoices.filter((i) => i.status !== "draft").map((i) => <li key={i.id} className="flex items-center justify-between gap-3 px-5 py-3 text-[14px]"><div><Link href={`/portail/${token}/facture/${i.id}`} className="font-semibold text-navy-900 underline">{i.number}</Link><p className="text-ink-500">{fmtDate(i.period_start, { month: "long", year: "numeric" })} · échéance {fmtDate(i.due_date)}</p></div><div className="text-right"><p className="font-semibold">{money(i.total)}</p><Badge status={i.status} /></div></li>)}</ul>}</section>
          <section><h2 className="mb-3 font-display text-[20px] font-semibold text-navy-950">Signalements</h2>
            <form action={reportIssueForm} className="card space-y-3 p-5"><input type="hidden" name="token" value={token} />
              <Field label="Site"><Select name="site_id" defaultValue={sites[0]?.id ?? ""}>{sites.map((s) => <option key={s.id} value={s.id}>{s.name}</option>)}</Select></Field>
              <Field label="Qu'est-ce qui ne va pas?"><Input name="title" required /></Field>
              <Field label="Détails"><Textarea name="description" rows={2} /></Field>
              <SubmitButton className="btn btn-dark">Signaler</SubmitButton>
              <p className="text-[12px] text-ink-500">Garantie : correction sans frais dans les 24 heures. Urgence? {BIZ.phoneDisplay}.</p>
            </form>
            {issues.length > 0 && <ul className="mt-3 space-y-2">{issues.slice(0, 6).map((i) => <li key={i.id} className="card flex items-start justify-between gap-3 p-3 text-[13.5px]"><div><p className="font-semibold text-navy-950">{i.title}</p><p className="text-ink-500">{fmtDateTime(i.reported_at)}{i.resolution ? ` · ${i.resolution}` : ""}</p></div><Badge status={i.status} /></li>)}</ul>}
          </section>
        </div>
        <footer className="border-t border-line pt-6 text-[12.5px] text-ink-500">{set.company_name} · {set.company_phone} · <a href={`mailto:${set.company_email}`} className="underline">{set.company_email}</a> · Ce lien est personnel : ne le partagez pas.</footer>
      </main>
    </div>
  );
}
