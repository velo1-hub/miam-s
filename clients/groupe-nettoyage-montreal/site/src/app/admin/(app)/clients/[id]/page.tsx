import Link from "next/link";
import { notFound } from "next/navigation";
import { getDB } from "@/lib/db";
import { requireSession } from "@/lib/ops/session";
import { BIZ } from "@/content/business";
import { addDays, fmtDate, fmtDateTime, money, monthStart, todayISO } from "@/lib/ops/core";
import { maps } from "@/lib/ops/queries";
import { Badge, Card, Input, PageHeader, Table, Td } from "@/components/admin/ui";
import { ActionButton, CopyButton, SubmitButton } from "@/components/admin/client";
import { ClientForm, SiteForm } from "@/components/admin/forms";
import { addNote, generateClientInvoice, regeneratePortalToken } from "../../actions";

export const dynamic = "force-dynamic";

export default async function ClientPage({ params, searchParams }: { params: Promise<{ id: string }>; searchParams: Promise<{ tab?: string }> }) {
  await requireSession(["owner", "manager"]); const { id } = await params; const { tab = "apercu" } = await searchParams; const db = getDB(); const c = await db.table("clients").get(id); if (!c) notFound();
  const m = await maps(db); const today = todayISO();
  const [sites, contracts, quotes, invoices, visits, issues, notes, events] = await Promise.all([
    db.table("sites").list({ where: { client_id: id } }), db.table("contracts").list({ where: { client_id: id } }), db.table("quotes").list({ where: { client_id: id }, orderBy: "created_at", desc: true }),
    db.table("invoices").list({ where: { client_id: id }, orderBy: "period_start", desc: true }), db.table("visits").list({ where: { client_id: id }, orderBy: "date", desc: true, limit: 60 }),
    db.table("issues").list({ where: { client_id: id }, orderBy: "reported_at", desc: true }), db.table("notes").list({ where: { entity_type: "client", entity_id: id } as never, orderBy: "created_at", desc: true }), db.table("events").list({ where: { entity_type: "client", entity_id: id } as never, orderBy: "created_at", desc: true, limit: 20 }),
  ]);
  const mrr = contracts.filter((k) => k.status === "active").reduce((a, k) => a + (k.billing === "monthly" ? k.monthly : k.per_visit * k.days.length * 52 / 12), 0);
  const outstanding = invoices.filter((i) => i.status === "sent" || i.status === "overdue").reduce((a, i) => a + i.total, 0);
  const done = visits.filter((v) => v.status === "done").length, missed = visits.filter((v) => v.status === "missed").length;
  const portal = `${process.env.NEXT_PUBLIC_SITE_URL ?? BIZ.url}/portail/${c.portal_token}`;
  const tabs: [string, string, number?][] = [["apercu", "Aperçu"], ["sites", "Sites", sites.length], ["ententes", "Ententes", contracts.length], ["soumissions", "Soumissions", quotes.length], ["passages", "Passages", visits.length], ["factures", "Factures", invoices.length], ["problemes", "Problèmes", issues.length], ["fiche", "Fiche"]];
  return (
    <>
      <PageHeader back={{ href: "/admin/clients", label: "Clients" }} eyebrow={`Client depuis le ${fmtDate(c.created_at, { day: "numeric", month: "long", year: "numeric" })}`} title={c.name} sub={`${c.contact_name} · ${c.email}${c.phone ? " · " + c.phone : ""}`}
        actions={<><Badge status={c.status} /><Link href={`/admin/soumissions/nouvelle?client=${id}`} className="btn btn-dark !min-h-[42px] !py-2">Soumission</Link><Link href={`/admin/contrats/nouveau?client=${id}`} className="btn btn-ghost !min-h-[42px] !py-2">Entente</Link><Link href={`/admin/passages/nouveau?site=${sites[0]?.id ?? ""}`} className="btn btn-ghost !min-h-[42px] !py-2">Passage ponctuel</Link></>} />
      <div className="mb-6 grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
        {[["Récurrent / mois", money(mrr)], ["À encaisser", money(outstanding)], ["Passages (60 derniers)", `${done} effectués · ${missed} manqués`], ["Problèmes ouverts", String(issues.filter((i) => i.status === "open" || i.status === "in_progress").length)]].map(([k, v]) => <div key={k} className="card p-4"><p className="text-[12px] font-medium uppercase tracking-wider text-ink-500">{k}</p><p className="mt-1 font-display text-[20px] font-semibold text-navy-950">{v}</p></div>)}
      </div>
      <nav className="mb-5 flex flex-wrap gap-1 rounded-full border border-line bg-white p-1 text-[13.5px] font-semibold">{tabs.map(([k, label, n]) => <Link key={k} href={`/admin/clients/${id}?tab=${k}`} className={`rounded-full px-3.5 py-2 ${tab === k ? "bg-navy-900 text-white" : "text-ink-600 hover:bg-sand-100"}`}>{label}{n != null ? <span className="ml-1.5 opacity-60">{n}</span> : null}</Link>)}</nav>

      {tab === "apercu" && (
        <div className="grid gap-6 xl:grid-cols-[1.2fr_1fr]">
          <div className="space-y-6">
            <Card title="Prochains passages">{visits.filter((v) => v.date >= today && v.status === "scheduled").length === 0 ? <p className="text-[13.5px] text-ink-500">Rien de planifié.</p> : <ul className="divide-y divide-line">{visits.filter((v) => v.date >= today && v.status === "scheduled").sort((a, b) => a.date.localeCompare(b.date)).slice(0, 6).map((v) => <li key={v.id} className="flex items-center justify-between py-2 text-[14px]"><Link href={`/admin/passages/${v.id}`} className="font-medium text-navy-950 hover:underline">{fmtDate(v.date, { weekday: "long", day: "numeric", month: "long" })} · {v.start}</Link><span className="text-ink-500">{m.site[v.site_id]?.name}</span></li>)}</ul>}</Card>
            <Card title="Notes"><form action={addNote} className="flex gap-2"><input type="hidden" name="entity_type" value="client" /><input type="hidden" name="entity_id" value={id} /><input type="hidden" name="path" value={`/admin/clients/${id}`} /><Input name="body" placeholder="Préférences, décideurs, historique…" required /><SubmitButton className="btn btn-dark">Ajouter</SubmitButton></form><ul className="mt-4 space-y-3">{notes.map((n) => <li key={n.id} className="rounded-xl bg-sand-50 p-3 text-[14px]"><p className="whitespace-pre-wrap text-navy-950">{n.body}</p><p className="mt-1 text-[12px] text-ink-500">{n.author} · {fmtDateTime(n.created_at)}</p></li>)}{c.notes && <li className="rounded-xl bg-sand-50 p-3 text-[14px] text-ink-700">{c.notes}</li>}</ul></Card>
          </div>
          <div className="space-y-6">
            <Card title="Portail client"><p className="text-[13.5px] text-ink-600">Le client y voit ses prochains passages, chaque rapport photo, ses factures, et peut accepter une soumission ou signaler un oubli (garantie 24 h). Le lien est unique et secret.</p><div className="mt-3 flex flex-wrap items-center gap-2"><code className="max-w-full truncate rounded-lg bg-sand-100 px-2.5 py-1.5 text-[12px]">{portal}</code><CopyButton text={portal} /><a href={portal} target="_blank" rel="noreferrer" className="chip !py-1.5 !text-[12.5px]">Ouvrir</a><ActionButton action={regeneratePortalToken.bind(null, id)} className="chip" confirm="Générer un nouveau lien? L'ancien cessera de fonctionner.">Régénérer</ActionButton></div></Card>
            <Card title="Activité">{events.length === 0 ? <p className="text-[13.5px] text-ink-500">—</p> : <ul className="space-y-2 text-[13.5px]">{events.map((e) => <li key={e.id} className="flex justify-between gap-3"><span className="text-navy-950">{e.summary}</span><span className="shrink-0 text-ink-500">{fmtDateTime(e.created_at)}</span></li>)}</ul>}</Card>
          </div>
        </div>
      )}
      {tab === "sites" && (<div className="space-y-6">{sites.map((s) => <Card key={s.id} title={`${s.name} · ${m.serviceName(s.service)}`} action={<Link href={`/admin/passages/nouveau?site=${s.id}`} className="text-[13px] font-semibold text-amber-ink">Passage ponctuel →</Link>}><SiteForm clientId={id} s={s} /></Card>)}<Card title="Ajouter un site"><SiteForm clientId={id} /></Card></div>)}
      {tab === "ententes" && (<Card pad={false}>{contracts.length === 0 ? <p className="p-5 text-[13.5px] text-ink-500">Aucune entente. Elle se crée en acceptant une soumission, ou directement.</p> : <Table head={["Site", "Fréquence", "Horaire", "Équipe", "Facturation", "Mensuel", "Début", "Statut"]}>{contracts.map((k) => <tr key={k.id} className="hover:bg-sand-50"><Td><Link href={`/admin/contrats/${k.id}`} className="font-semibold text-navy-900 underline">{m.site[k.site_id]?.name}</Link></Td><Td>{k.frequency_label}</Td><Td>{k.start_time} · {k.duration_h} h</Td><Td>{k.staff_ids.map((x) => m.staffById[x]?.name.split(" ")[0]).filter(Boolean).join(", ") || <span className="text-coral">—</span>}</Td><Td>{k.billing === "monthly" ? "Forfait" : "Au passage"}</Td><Td className="font-semibold">{money(k.monthly)}</Td><Td>{fmtDate(k.start_date)}</Td><Td><Badge status={k.status} /></Td></tr>)}</Table>}</Card>)}
      {tab === "soumissions" && (<Card pad={false}>{quotes.length === 0 ? <p className="p-5 text-[13.5px] text-ink-500">Aucune soumission.</p> : <Table head={["Numéro", "Site", "Fréquence", "Mensuel", "Valide jusqu'au", "Statut"]}>{quotes.map((q) => <tr key={q.id} className="hover:bg-sand-50"><Td><Link href={`/admin/soumissions/${q.id}`} className="font-semibold text-navy-900 underline">{q.number}</Link></Td><Td>{m.site[q.site_id]?.name}</Td><Td>{q.frequency_label}</Td><Td className="font-semibold">{money(q.monthly)}</Td><Td>{fmtDate(q.valid_until)}</Td><Td><Badge status={q.status} /></Td></tr>)}</Table>}</Card>)}
      {tab === "passages" && (<Card pad={false}><Table head={["Date", "Site", "Heure", "Équipe", "Tâches", "Photos", "Rapport", "Statut"]}>{visits.map((v) => <tr key={v.id} className="hover:bg-sand-50"><Td><Link href={`/admin/passages/${v.id}`} className="font-semibold text-navy-900 underline">{fmtDate(v.date)}</Link></Td><Td>{m.site[v.site_id]?.name}</Td><Td>{v.start}–{v.end}</Td><Td>{v.staff_ids.map((x) => m.staffById[x]?.name.split(" ")[0]).filter(Boolean).join(", ")}</Td><Td>{v.tasks.filter((t) => t.done).length}/{v.tasks.length}</Td><Td>{v.photos.length}</Td><Td>{v.report_sent_at ? "Envoyé" : "—"}</Td><Td><Badge status={v.status} /></Td></tr>)}</Table></Card>)}
      {tab === "factures" && (<div className="space-y-4"><div className="flex flex-wrap gap-2">{[monthStart(addDays(today, -30)), monthStart(today)].map((mo) => <ActionButton key={mo} action={generateClientInvoice.bind(null, id, mo)} className="btn btn-dark">Générer {fmtDate(mo, { month: "long", year: "numeric" })}</ActionButton>)}</div><Card pad={false}>{invoices.length === 0 ? <p className="p-5 text-[13.5px] text-ink-500">Aucune facture.</p> : <Table head={["Numéro", "Période", "Total", "Échéance", "Statut"]}>{invoices.map((i) => <tr key={i.id} className="hover:bg-sand-50"><Td><Link href={`/admin/factures/${i.id}`} className="font-semibold text-navy-900 underline">{i.number}</Link></Td><Td>{fmtDate(i.period_start, { month: "long", year: "numeric" })}</Td><Td className="font-semibold">{money(i.total)}</Td><Td>{fmtDate(i.due_date)}</Td><Td><Badge status={i.status} /></Td></tr>)}</Table>}</Card></div>)}
      {tab === "problemes" && (<Card pad={false}>{issues.length === 0 ? <p className="p-5 text-[13.5px] text-ink-500">Aucun problème signalé.</p> : <Table head={["Signalé", "Titre", "Par", "Résolution", "Statut"]}>{issues.map((i) => <tr key={i.id}><Td>{fmtDateTime(i.reported_at)}</Td><Td className="font-semibold text-navy-950">{i.title}</Td><Td>{i.reported_by}</Td><Td>{i.resolution ?? "—"}</Td><Td><Badge status={i.status} /></Td></tr>)}</Table>}<div className="border-t border-line p-4"><Link href="/admin/problemes" className="text-[13px] font-semibold text-amber-ink">Gérer les problèmes →</Link></div></Card>)}
      {tab === "fiche" && <Card title="Fiche client"><ClientForm c={c} /></Card>}
    </>
  );
}
