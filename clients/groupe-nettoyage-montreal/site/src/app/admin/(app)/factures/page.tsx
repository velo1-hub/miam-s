import Link from "next/link";
import { getDB } from "@/lib/db";
import { requireSession } from "@/lib/ops/session";
import { addDays, fmtDate, money, monthStart, todayISO } from "@/lib/ops/core";
import { maps } from "@/lib/ops/queries";
import { Badge, Card, Empty, PageHeader, Table, Td } from "@/components/admin/ui";
import { SubmitButton } from "@/components/admin/client";
import { generateInvoicesForm } from "../actions";

export const dynamic = "force-dynamic";

export default async function Invoices({ searchParams }: { searchParams: Promise<{ s?: string }> }) {
  await requireSession(["owner", "manager"]); const sp = await searchParams; const db = getDB(); const m = await maps(db); const today = todayISO();
  const all = await db.table("invoices").list({ orderBy: "created_at", desc: true }); const rows = sp.s ? all.filter((i) => i.status === sp.s) : all;
  const sum = (st: string[]) => all.filter((i) => st.includes(i.status)).reduce((a, i) => a + i.total, 0);
  const prev = monthStart(addDays(today, -30));
  return (
    <>
      <PageHeader title="Factures" sub={`À encaisser ${money(sum(["sent", "overdue"]))} · en retard ${money(sum(["overdue"]))} · encaissé (toutes périodes) ${money(sum(["paid"]))}. TPS et TVQ calculées selon les paramètres.`}
        actions={<form action={generateInvoicesForm} className="flex items-center gap-2"><input type="month" name="month" defaultValue={prev.slice(0, 7)} className="field !min-h-[42px] !py-2" /><SubmitButton className="btn btn-primary">Générer le mois</SubmitButton></form>} />
      <div className="mb-4 flex flex-wrap gap-2">{[["", "Toutes"], ["draft", "Brouillons"], ["sent", "Envoyées"], ["overdue", "En retard"], ["paid", "Payées"], ["void", "Annulées"]].map(([k, l]) => <Link key={k} href={k ? `/admin/factures?s=${k}` : "/admin/factures"} className={`chip ${(sp.s ?? "") === k ? "chip-on" : ""}`}>{l} <span className="ml-1 opacity-60">{k ? all.filter((i) => i.status === k).length : all.length}</span></Link>)}</div>
      <Card pad={false}>
        {rows.length === 0 ? <div className="p-5"><Empty title="Aucune facture" sub="Générez le mois précédent : une facture par client actif, forfaits mensuels et passages effectués." /></div> : (
          <Table head={["Numéro", "Client", "Période", "Sous-total", "Taxes", "Total", "Échéance", "Statut"]}>
            {rows.map((i) => <tr key={i.id} className={`hover:bg-sand-50 ${i.status === "overdue" ? "bg-coral/5" : ""}`}><Td><Link href={`/admin/factures/${i.id}`} className="font-semibold text-navy-900 underline">{i.number}</Link></Td><Td>{m.client[i.client_id]?.name}</Td><Td>{fmtDate(i.period_start, { month: "long", year: "numeric" })}</Td><Td>{money(i.subtotal)}</Td><Td>{money(i.gst + i.qst)}</Td><Td className="font-semibold">{money(i.total)}</Td><Td>{fmtDate(i.due_date)}</Td><Td><Badge status={i.status} /></Td></tr>)}
          </Table>
        )}
      </Card>
    </>
  );
}
