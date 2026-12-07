import Link from "next/link";
import { notFound } from "next/navigation";
import { getDB } from "@/lib/db";
import { requireSession } from "@/lib/ops/session";
import { fmtDate, getSettings, money, todayISO } from "@/lib/ops/core";
import { maps } from "@/lib/ops/queries";
import { Badge, Card, PageHeader, Table, Td } from "@/components/admin/ui";
import { ActionButton } from "@/components/admin/client";
import { QuoteForm } from "@/components/admin/QuoteForm";
import { generateContractVisits, saveContractForm, setContractStatus } from "../../actions";

export const dynamic = "force-dynamic";

export default async function ContractPage({ params }: { params: Promise<{ id: string }> }) {
  await requireSession(["owner", "manager"]); const { id } = await params; const db = getDB(); const c = await db.table("contracts").get(id); if (!c) notFound();
  const m = await maps(db); const set = await getSettings(db); const today = todayISO();
  const visits = await db.table("visits").list({ where: { contract_id: id } as never, orderBy: "date", desc: true, limit: 40 });
  const upcoming = visits.filter((v) => v.date >= today && v.status !== "cancelled").sort((a, b) => a.date.localeCompare(b.date));
  const past = visits.filter((v) => v.date < today); const done = past.filter((v) => v.status === "done").length;
  return (
    <>
      <PageHeader back={{ href: "/admin/contrats", label: "Ententes" }} eyebrow={`Entente depuis le ${fmtDate(c.start_date, { day: "numeric", month: "long", year: "numeric" })}${c.quote_id ? " · issue d'une soumission" : ""}`} title={`${m.client[c.client_id]?.name ?? ""} · ${m.site[c.site_id]?.name ?? ""}`} sub={`${c.frequency_label} à ${c.start_time} · ${money(c.monthly)} / mois avant taxes · ${c.billing === "monthly" ? "forfait mensuel" : "facturé au passage"}`}
        actions={<>
          <Badge status={c.status} />
          <Link href={`/admin/clients/${c.client_id}`} className="btn btn-ghost !min-h-[42px] !py-2">Fiche client</Link>
          {c.status === "active" && <ActionButton action={generateContractVisits.bind(null, id, 8)} className="btn btn-dark">Générer 8 semaines</ActionButton>}
          {c.status === "active" ? <ActionButton action={setContractStatus.bind(null, id, "paused")} className="btn btn-ghost" confirm="Mettre l'entente en pause? Les passages futurs seront annulés.">Pause</ActionButton> : c.status === "paused" ? <ActionButton action={setContractStatus.bind(null, id, "active")} className="btn btn-primary">Reprendre</ActionButton> : null}
          {c.status !== "ended" && <ActionButton action={setContractStatus.bind(null, id, "ended")} className="btn btn-ghost" confirm="Terminer l'entente définitivement?">Terminer</ActionButton>}
        </>} />
      <div className="mb-6 grid gap-3 sm:grid-cols-3">{[["Passages à venir (planifiés)", String(upcoming.length)], ["Effectués / passés", `${done} / ${past.length}`], ["Fiabilité", past.length ? `${Math.round((done / past.length) * 100)} %` : "—"]].map(([k, v]) => <div key={k} className="card p-4"><p className="text-[12px] font-medium uppercase tracking-wider text-ink-500">{k}</p><p className="mt-1 font-display text-[20px] font-semibold text-navy-950">{v}</p></div>)}</div>
      <div className="mb-6"><Card title="Prochains passages" pad={false}>{upcoming.length === 0 ? <p className="p-5 text-[13.5px] text-ink-500">Aucun passage planifié. Générez l'horaire.</p> : <Table head={["Date", "Heure", "Équipe", "Statut"]} dense>{upcoming.slice(0, 12).map((v) => <tr key={v.id} className="hover:bg-sand-50"><Td><Link href={`/admin/passages/${v.id}`} className="font-semibold text-navy-900 underline">{fmtDate(v.date, { weekday: "long", day: "numeric", month: "long" })}</Link></Td><Td>{v.start}–{v.end}</Td><Td>{v.staff_ids.map((x) => m.staffById[x]?.name).filter(Boolean).join(", ") || <span className="text-coral">—</span>}</Td><Td><Badge status={v.status} /></Td></tr>)}</Table>}</Card></div>
      <QuoteForm action={saveContractForm} mode="contract" clients={m.clients} sites={m.sites} staff={m.staff} initial={{ ...c, staff_ids: c.staff_ids, start_date: c.start_date, end_date: c.end_date, status: c.status, visits_per_month: c.days.length * 52 / 12 }} defaults={{ start_time: set.default_start_time, valid_until: "" }} submitLabel="Enregistrer l'entente (les passages futurs suivent)" />
    </>
  );
}
