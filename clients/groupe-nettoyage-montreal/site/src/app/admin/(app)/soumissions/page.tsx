import Link from "next/link";
import { getDB } from "@/lib/db";
import { requireSession } from "@/lib/ops/session";
import { fmtDate, money } from "@/lib/ops/core";
import { maps } from "@/lib/ops/queries";
import { Badge, Card, Empty, PageHeader, Table, Td } from "@/components/admin/ui";

export const dynamic = "force-dynamic";

export default async function Quotes() {
  await requireSession(["owner", "manager"]); const db = getDB(); const m = await maps(db);
  const quotes = await db.table("quotes").list({ orderBy: "created_at", desc: true });
  const sent = quotes.filter((q) => q.status === "sent"); const won = quotes.filter((q) => q.status === "accepted").length; const decided = won + quotes.filter((q) => q.status === "declined").length;
  return (
    <>
      <PageHeader title="Soumissions" sub={`${sent.length} en attente (${money(sent.reduce((a, q) => a + q.monthly, 0))} / mois) · taux d'acceptation ${decided ? Math.round((won / decided) * 100) : 0} %. Les montants restent internes : rien n'est affiché sur le site.`} actions={<Link href="/admin/soumissions/nouvelle" className="btn btn-primary !min-h-[42px] !py-2">Nouvelle soumission</Link>} />
      <Card pad={false}>
        {quotes.length === 0 ? <div className="p-5"><Empty title="Aucune soumission" sub="Créez-en une après la visite d'évaluation : le client peut l'accepter en ligne depuis son portail." action={<Link href="/admin/soumissions/nouvelle" className="btn btn-primary">Nouvelle soumission</Link>} /></div> : (
          <Table head={["Numéro", "Client · site", "Service", "Fréquence", "Par passage", "Mensuel", "Valide jusqu'au", "Statut"]}>
            {quotes.map((q) => <tr key={q.id} className="hover:bg-sand-50"><Td><Link href={`/admin/soumissions/${q.id}`} className="font-semibold text-navy-900 underline">{q.number}</Link></Td><Td><p className="font-semibold text-navy-950">{m.client[q.client_id]?.name}</p><p className="text-ink-500">{m.site[q.site_id]?.name}</p></Td><Td>{m.serviceName(q.service)}</Td><Td>{q.frequency_label}</Td><Td>{money(q.per_visit)}</Td><Td className="font-semibold">{money(q.monthly)}</Td><Td>{fmtDate(q.valid_until)}</Td><Td><Badge status={q.status} /></Td></tr>)}
          </Table>
        )}
      </Card>
    </>
  );
}
