import Link from "next/link";
import { getDB } from "@/lib/db";
import { requireSession } from "@/lib/ops/session";
import { money } from "@/lib/ops/core";
import { Badge, Card, Empty, PageHeader, Table, Td } from "@/components/admin/ui";

export const dynamic = "force-dynamic";

export default async function Clients({ searchParams }: { searchParams: Promise<{ q?: string }> }) {
  await requireSession(["owner", "manager"]); const sp = await searchParams; const db = getDB(); const q = (sp.q ?? "").toLowerCase();
  const [clients, sites, contracts, issues] = await Promise.all([db.table("clients").list({ orderBy: "name" }), db.table("sites").list(), db.table("contracts").list({ where: { status: "active" } }), db.table("issues").list({ where: { status: "open" } })]);
  const rows = clients.filter((c) => !q || `${c.name} ${c.contact_name} ${c.email}`.toLowerCase().includes(q));
  const mrr = (id: string) => contracts.filter((c) => c.client_id === id).reduce((a, c) => a + (c.billing === "monthly" ? c.monthly : c.per_visit * c.days.length * 52 / 12), 0);
  return (
    <>
      <PageHeader title="Clients et sites" sub={`${clients.filter((c) => c.status === "active").length} clients actifs · ${sites.length} sites · ${money(contracts.reduce((a, c) => a + (c.billing === "monthly" ? c.monthly : c.per_visit * c.days.length * 52 / 12), 0))} / mois récurrents`}
        actions={<><form className="flex gap-2"><input name="q" defaultValue={sp.q ?? ""} placeholder="Rechercher…" className="field !min-h-[42px] !py-2" /><button className="btn btn-ghost !min-h-[42px] !py-2">OK</button></form><Link href="/admin/clients/nouveau" className="btn btn-primary !min-h-[42px] !py-2">Nouveau client</Link></>} />
      <Card pad={false}>
        {rows.length === 0 ? <div className="p-5"><Empty title="Aucun client" sub="Un client naît d'une demande convertie ou d'une fiche créée à la main." action={<Link href="/admin/clients/nouveau" className="btn btn-primary">Nouveau client</Link>} /></div> : (
          <Table head={["Client", "Contact", "Sites", "Ententes actives", "Récurrent / mois", "Problèmes", "Statut"]}>
            {rows.map((c) => { const cs = sites.filter((s) => s.client_id === c.id); const n = contracts.filter((k) => k.client_id === c.id).length; const open = issues.filter((i) => i.client_id === c.id).length; return (
              <tr key={c.id} className="hover:bg-sand-50"><Td><Link href={`/admin/clients/${c.id}`} className="font-semibold text-navy-900 underline">{c.name}</Link></Td><Td><p>{c.contact_name}</p><p className="text-ink-500">{c.email}{c.phone ? ` · ${c.phone}` : ""}</p></Td><Td>{cs.length} <span className="text-ink-500">{cs.slice(0, 2).map((s) => s.name).join(", ")}{cs.length > 2 ? "…" : ""}</span></Td><Td>{n}</Td><Td className="font-semibold">{money(mrr(c.id))}</Td><Td>{open ? <span className="rounded-full bg-coral/15 px-2 py-0.5 text-[12px] font-semibold text-coral">{open} ouvert(s)</span> : "—"}</Td><Td><Badge status={c.status} /></Td></tr>); })}
          </Table>
        )}
      </Card>
    </>
  );
}
