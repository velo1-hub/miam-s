import Link from "next/link";
import { getDB } from "@/lib/db";
import { requireSession } from "@/lib/ops/session";
import { addDays, fmtDate, todayISO } from "@/lib/ops/core";
import { maps } from "@/lib/ops/queries";
import { Badge, Card, Empty, PageHeader, Table, Td } from "@/components/admin/ui";
import { ActionButton } from "@/components/admin/client";
import { updateBooking } from "../actions";

export const dynamic = "force-dynamic";

export default async function Walkthroughs({ searchParams }: { searchParams: Promise<{ past?: string }> }) {
  await requireSession(["owner", "manager"]); const sp = await searchParams; const db = getDB(); const m = await maps(db); const today = todayISO();
  const all = await db.table("bookings").list({ range: sp.past ? { col: "date", to: addDays(today, -1) } : { col: "date", from: today } });
  const rows = all.sort((a, b) => `${a.date}${a.slot_start}`.localeCompare(`${b.date}${b.slot_start}`) * (sp.past ? -1 : 1));
  return (
    <>
      <PageHeader title="Visites d'évaluation" sub="Les visites réservées sur le site, par l'assistant ou depuis une fiche. 20 minutes sur place, puis la soumission dans les 24 heures." actions={<Link href={sp.past ? "/admin/visites" : "/admin/visites?past=1"} className="btn btn-ghost !min-h-[42px] !py-2">{sp.past ? "À venir" : "Historique"}</Link>} />
      <Card pad={false}>
        {rows.length === 0 ? <div className="p-5"><Empty title={sp.past ? "Aucune visite passée" : "Aucune visite planifiée"} sub="Planifiez-en une depuis une demande du pipeline." /></div> : (
          <Table head={["Quand", "Entreprise", "Adresse", "Service", "Contact", "Statut", ""]}>
            {rows.map((b) => (
              <tr key={b.id} className={b.date === today ? "bg-amber-500/5" : ""}>
                <Td><p className="font-semibold text-navy-950">{fmtDate(b.date, { weekday: "short", day: "numeric", month: "short" })}</p><p className="text-ink-500">{b.slot_start}–{b.slot_end}</p></Td>
                <Td><p className="font-semibold text-navy-950">{b.company || b.name}</p>{b.lead_id && <Link href={`/admin/pipeline/${b.lead_id}`} className="text-[12.5px] font-semibold text-amber-ink">Demande →</Link>}</Td>
                <Td><span className="text-ink-700">{b.address}</span></Td>
                <Td>{m.serviceName(b.service)}</Td>
                <Td><p>{b.name}</p><p className="text-ink-500">{b.phone}</p></Td>
                <Td><Badge status={b.status} /></Td>
                <Td>{b.status === "confirmed" && <div className="flex flex-wrap gap-1.5"><ActionButton action={updateBooking.bind(null, b.id, { status: "completed" })} className="chip">Effectuée</ActionButton><ActionButton action={updateBooking.bind(null, b.id, { status: "no_show" })} className="chip" confirm="Marquer le client absent?">Absent</ActionButton><ActionButton action={updateBooking.bind(null, b.id, { status: "cancelled" })} className="chip" confirm="Annuler cette visite?">Annuler</ActionButton></div>}{b.status === "completed" && b.client_id && <Link href={`/admin/soumissions/nouvelle?client=${b.client_id}${b.lead_id ? `&lead=${b.lead_id}` : ""}`} className="chip chip-on">Soumission</Link>}{b.status === "completed" && !b.client_id && b.lead_id && <Link href={`/admin/pipeline/${b.lead_id}`} className="chip chip-on">Convertir</Link>}</Td>
              </tr>))}
          </Table>
        )}
      </Card>
    </>
  );
}
