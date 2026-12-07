import Link from "next/link";
import { getDB } from "@/lib/db";
import { requireSession } from "@/lib/ops/session";
import { can } from "@/lib/ops/auth";
import { addDays, fmtDate, fmtDateTime, money, todayISO, weekStart } from "@/lib/ops/core";
import { maps, hoursLeft, initials } from "@/lib/ops/queries";
import { STAGES } from "@/lib/ops/pipeline";
import { Badge, Card, Empty, PageHeader, Stat, Timeline } from "@/components/admin/ui";
import { ActionButton } from "@/components/admin/client";
import { loadDemo, generateAllVisits } from "./actions";
import { redirect } from "next/navigation";

export const dynamic = "force-dynamic";

export default async function Dashboard() {
  const s = await requireSession(); if (!can.manage(s.role)) redirect("/admin/mes-passages");
  const db = getDB(); const today = todayISO(); const m = await maps(db);
  const [leads, bookings, visitsToday, visitsWeek, issues, invoices, contracts, quotes, events] = await Promise.all([
    db.table("leads").list({ limit: 500 }), db.table("bookings").list({ range: { col: "date", from: today, to: addDays(today, 7) } }),
    db.table("visits").list({ where: { date: today } }), db.table("visits").list({ range: { col: "date", from: weekStart(today), to: addDays(weekStart(today), 6) } }),
    db.table("issues").list(), db.table("invoices").list(), db.table("contracts").list({ where: { status: "active" } }), db.table("quotes").list(), db.table("events").list({ orderBy: "created_at", desc: true, limit: 12 }),
  ]);
  const empty = !m.clients.length;
  const newLeads = leads.filter((l) => l.status === "new" || l.status === "contacted");
  const overdueActions = leads.filter((l) => l.next_action_at && l.next_action_at.slice(0, 10) < today && !["won", "lost"].includes(l.status));
  const openIssues = issues.filter((i) => i.status === "open" || i.status === "in_progress");
  const overdue = invoices.filter((i) => i.status === "overdue"); const outstanding = invoices.filter((i) => i.status === "sent" || i.status === "overdue").reduce((a, i) => a + i.total, 0);
  const mrr = contracts.reduce((a, c) => a + (c.billing === "monthly" ? c.monthly : c.per_visit * (c.days.length * 52 / 12)), 0);
  const doneWeek = visitsWeek.filter((v) => v.status === "done").length, missedWeek = visitsWeek.filter((v) => v.status === "missed").length;
  const walkthroughs = bookings.filter((b) => b.status === "confirmed").sort((a, b) => `${a.date}${a.slot_start}`.localeCompare(`${b.date}${b.slot_start}`));
  const pendingQuotes = quotes.filter((q) => q.status === "sent");
  return (
    <>
      <PageHeader eyebrow={fmtDate(today, { weekday: "long", day: "numeric", month: "long", year: "numeric" })} title={`Bonjour, ${s.name.split(" ")[0]}`} sub="L'état de l'entreprise ce matin : ventes, opérations du jour, problèmes à régler et argent à encaisser."
        actions={<><Link href="/admin/horaire" className="btn btn-dark !min-h-[42px] !py-2">Horaire de la semaine</Link><Link href="/admin/soumissions/nouvelle" className="btn btn-primary !min-h-[42px] !py-2">Nouvelle soumission</Link></>} />
      {empty && (
        <div className="mb-6 rounded-2xl border border-amber-500/40 bg-amber-500/10 p-5 sm:flex sm:items-center sm:justify-between">
          <div><p className="font-semibold text-navy-950">Le système est vide.</p><p className="text-[14px] text-ink-700">Chargez un jeu de données réaliste pour explorer chaque écran : clients, ententes, horaire, rapports, factures, problèmes. Tout se supprime en relançant le projet avec une base vide.</p></div>
          {s.role === "owner" && <form action={loadDemo} className="mt-3 sm:mt-0"><button className="btn btn-primary !min-h-[42px] !py-2">Charger la démonstration</button></form>}
        </div>
      )}
      <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
        <Stat label="Nouvelles demandes" value={newLeads.length} hint={overdueActions.length ? `${overdueActions.length} relance(s) en retard` : "Toutes les relances à jour"} tone={overdueActions.length ? "coral" : "amber"} href="/admin/pipeline" />
        <Stat label="Passages aujourd'hui" value={visitsToday.length} hint={`${visitsToday.filter((v) => v.status === "done").length} effectués · ${visitsToday.filter((v) => v.status === "in_progress").length} en cours`} tone="navy" href="/admin/horaire" />
        <Stat label="Problèmes ouverts" value={openIssues.length} hint={openIssues.some((i) => hoursLeft(i.due_at) < 0) ? "Garantie 24 h dépassée" : openIssues.length ? "Dans la fenêtre de 24 h" : "Rien à corriger"} tone={openIssues.length ? "coral" : "teal"} href="/admin/problemes" />
        <Stat label="Revenu mensuel récurrent" value={money(mrr)} hint={`${contracts.length} entente(s) active(s)`} tone="teal" href="/admin/contrats" />
        <Stat label="À encaisser" value={money(outstanding)} hint={overdue.length ? `${overdue.length} facture(s) en retard` : "Aucun retard"} tone={overdue.length ? "coral" : "navy"} href="/admin/factures" />
        <Stat label="Soumissions en attente" value={pendingQuotes.length} hint={pendingQuotes.length ? money(pendingQuotes.reduce((a, q) => a + q.monthly, 0)) + " / mois potentiels" : "Toutes répondues"} tone="amber" href="/admin/soumissions" />
        <Stat label="Visites d'évaluation (7 j)" value={walkthroughs.length} hint={walkthroughs[0] ? `Prochaine ${fmtDate(walkthroughs[0].date)} ${walkthroughs[0].slot_start}` : "Aucune planifiée"} tone="navy" href="/admin/visites" />
        <Stat label="Fiabilité de la semaine" value={visitsWeek.length ? `${Math.round((doneWeek / Math.max(1, doneWeek + missedWeek)) * 100)} %` : "—"} hint={`${doneWeek} effectués · ${missedWeek} manqué(s)`} tone={missedWeek ? "coral" : "teal"} href="/admin/horaire" />
      </div>

      <div className="mt-6 grid gap-6 xl:grid-cols-[1.3fr_1fr]">
        <Card title="Feuille de route du jour" action={<ActionButton action={generateAllVisits} className="chip">Compléter l'horaire (4 sem.)</ActionButton>} pad={false}>
          {visitsToday.length === 0 ? <div className="p-5"><Empty title="Aucun passage aujourd'hui" sub="Les passages se génèrent automatiquement à partir des ententes actives." /></div> : (
            <ul className="divide-y divide-line">{visitsToday.sort((a, b) => a.start.localeCompare(b.start)).map((v) => (
              <li key={v.id}><Link href={`/admin/passages/${v.id}`} className="flex items-center gap-4 px-5 py-3.5 hover:bg-sand-50">
                <div className="w-[88px] shrink-0 text-[13px] font-semibold text-navy-950">{v.start}–{v.end}</div>
                <div className="min-w-0 flex-1"><p className="truncate text-[14.5px] font-semibold text-navy-950">{m.site[v.site_id]?.name ?? "Site"}</p><p className="truncate text-[12.5px] text-ink-500">{m.client[v.client_id]?.name} · {m.site[v.site_id]?.address}</p></div>
                <div className="hidden -space-x-2 sm:flex">{v.staff_ids.map((id) => m.staffById[id]).filter(Boolean).map((st) => <span key={st.id} title={st.name} className="flex h-8 w-8 items-center justify-center rounded-full border-2 border-white text-[11px] font-semibold text-white" style={{ background: st.color }}>{initials(st.name)}</span>)}</div>
                <Badge status={v.status} />
              </Link></li>))}</ul>
          )}
        </Card>
        <div className="space-y-6">
          <Card title="Pipeline" action={<Link href="/admin/pipeline" className="text-[13px] font-semibold text-amber-ink">Ouvrir →</Link>}>
            <ul className="space-y-2">{STAGES.filter((st) => st.id !== "lost").map((st) => { const n = leads.filter((l) => l.status === st.id).length; const v = leads.filter((l) => l.status === st.id).reduce((a, l) => a + (l.value_monthly ?? 0), 0); return <li key={st.id} className="flex items-center justify-between text-[14px]"><span className="flex items-center gap-2"><Badge status={st.id} /><span className="text-ink-600">{n}</span></span>{v > 0 && <span className="text-[13px] text-ink-500">{money(v)} / mois</span>}</li>; })}</ul>
            {overdueActions.length > 0 && <div className="mt-4 rounded-xl bg-coral/10 p-3 text-[13px] text-coral"><strong>{overdueActions.length} relance(s) en retard :</strong> {overdueActions.slice(0, 3).map((l) => l.company || l.name).join(", ")}{overdueActions.length > 3 ? "…" : ""}</div>}
          </Card>
          <Card title="Problèmes à corriger (garantie 24 h)" action={<Link href="/admin/problemes" className="text-[13px] font-semibold text-amber-ink">Tous →</Link>}>
            {openIssues.length === 0 ? <p className="text-[13.5px] text-ink-500">Aucun problème ouvert.</p> : <ul className="space-y-3">{openIssues.slice(0, 4).map((i) => { const h = hoursLeft(i.due_at); return <li key={i.id} className="flex items-start justify-between gap-3 text-[14px]"><div><p className="font-semibold text-navy-950">{i.title}</p><p className="text-[12.5px] text-ink-500">{m.client[i.client_id]?.name}</p></div><span className={`whitespace-nowrap rounded-full px-2.5 py-1 text-[11.5px] font-semibold ${h < 0 ? "bg-coral text-white" : h < 6 ? "bg-coral/15 text-coral" : "bg-amber-500/15 text-amber-ink"}`}>{h < 0 ? `${-h} h de retard` : `${h} h restantes`}</span></li>; })}</ul>}
          </Card>
        </div>
      </div>

      <div className="mt-6 grid gap-6 xl:grid-cols-2">
        <Card title="Visites d'évaluation à venir" action={<Link href="/admin/visites" className="text-[13px] font-semibold text-amber-ink">Toutes →</Link>}>
          {walkthroughs.length === 0 ? <p className="text-[13.5px] text-ink-500">Aucune visite planifiée dans les 7 prochains jours.</p> : <ul className="divide-y divide-line">{walkthroughs.slice(0, 5).map((b) => <li key={b.id} className="flex items-center justify-between gap-3 py-2.5 text-[14px]"><div><p className="font-semibold text-navy-950">{b.company || b.name}</p><p className="text-[12.5px] text-ink-500">{b.address}</p></div><div className="text-right"><p className="font-semibold text-navy-950">{fmtDate(b.date)} · {b.slot_start}</p><p className="text-[12px] text-ink-500">{m.serviceName(b.service)}</p></div></li>)}</ul>}
        </Card>
        <Card title="Activité récente"><Timeline items={events.map((e) => ({ at: fmtDateTime(e.created_at), title: e.summary, by: e.actor }))} /></Card>
      </div>
    </>
  );
}
