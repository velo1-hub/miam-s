import Link from "next/link";
import { getDB } from "@/lib/db";
import { requireSession } from "@/lib/ops/session";
import { DAYS_FR, fmtDate, money } from "@/lib/ops/core";
import { maps } from "@/lib/ops/queries";
import { Badge, Card, Empty, PageHeader, Table, Td } from "@/components/admin/ui";

export const dynamic = "force-dynamic";

export default async function Contracts({ searchParams }: { searchParams: Promise<{ all?: string }> }) {
  await requireSession(["owner", "manager"]); const sp = await searchParams; const db = getDB(); const m = await maps(db);
  const contracts = (await db.table("contracts").list({ orderBy: "created_at", desc: true })).filter((c) => sp.all || c.status !== "ended");
  const mrr = contracts.filter((c) => c.status === "active").reduce((a, c) => a + (c.billing === "monthly" ? c.monthly : c.per_visit * c.days.length * 52 / 12), 0);
  return (
    <>
      <PageHeader title="Ententes de service" sub={`${contracts.filter((c) => c.status === "active").length} actives · ${money(mrr)} / mois. Chaque entente génère l'horaire, les listes de vérification et la facture mensuelle.`} actions={<><Link href={sp.all ? "/admin/contrats" : "/admin/contrats?all=1"} className="btn btn-ghost !min-h-[42px] !py-2">{sp.all ? "Masquer les terminées" : "Voir les terminées"}</Link><Link href="/admin/contrats/nouveau" className="btn btn-primary !min-h-[42px] !py-2">Nouvelle entente</Link></>} />
      <Card pad={false}>
        {contracts.length === 0 ? <div className="p-5"><Empty title="Aucune entente" sub="Acceptez une soumission ou créez une entente directement." /></div> : (
          <Table head={["Client · site", "Service", "Jours", "Heure", "Équipe", "Facturation", "Mensuel", "Depuis", "Statut"]}>
            {contracts.map((c) => <tr key={c.id} className="hover:bg-sand-50"><Td><Link href={`/admin/contrats/${c.id}`} className="font-semibold text-navy-900 underline">{m.client[c.client_id]?.name}</Link><p className="text-ink-500">{m.site[c.site_id]?.name}</p></Td><Td>{m.serviceName(c.service)}</Td><Td>{c.days.map((d) => DAYS_FR[d]).join(" ")}</Td><Td>{c.start_time} · {c.duration_h} h</Td><Td>{c.staff_ids.map((x) => m.staffById[x]?.name.split(" ")[0]).filter(Boolean).join(", ") || <span className="font-semibold text-coral">Non assignée</span>}</Td><Td>{c.billing === "monthly" ? "Forfait" : "Au passage"}</Td><Td className="font-semibold">{money(c.monthly)}</Td><Td>{fmtDate(c.start_date)}</Td><Td><Badge status={c.status} /></Td></tr>)}
          </Table>
        )}
      </Card>
    </>
  );
}
