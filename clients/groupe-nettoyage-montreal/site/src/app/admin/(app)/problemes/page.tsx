import Link from "next/link";
import { getDB } from "@/lib/db";
import { requireSession } from "@/lib/ops/session";
import { fmtDateTime } from "@/lib/ops/core";
import { hoursLeft, maps } from "@/lib/ops/queries";
import { Badge, Card, Empty, Field, Input, PageHeader, Select, Textarea } from "@/components/admin/ui";
import { ActionButton, SubmitButton } from "@/components/admin/client";
import { createIssueForm, resolveIssueForm, setIssueStatus } from "../actions";

export const dynamic = "force-dynamic";

export default async function Issues({ searchParams }: { searchParams: Promise<{ all?: string }> }) {
  await requireSession(["owner", "manager"]); const sp = await searchParams; const db = getDB(); const m = await maps(db);
  const issues = (await db.table("issues").list({ orderBy: "reported_at", desc: true })).filter((i) => sp.all || i.status === "open" || i.status === "in_progress");
  return (
    <>
      <PageHeader title="Problèmes et garantie 24 h" sub="Tout signalement d'un client est corrigé sans frais dans les 24 heures. Le compte à rebours part du signalement." actions={<Link href={sp.all ? "/admin/problemes" : "/admin/problemes?all=1"} className="btn btn-ghost !min-h-[42px] !py-2">{sp.all ? "Ouverts seulement" : "Tout l'historique"}</Link>} />
      <div className="grid gap-6 xl:grid-cols-[1.4fr_1fr]">
        <div className="space-y-4">
          {issues.length === 0 && <Empty title="Aucun problème ouvert" sub="Quand un client signale un oubli depuis son portail ou par courriel, il apparaît ici avec le délai restant." />}
          {issues.map((i) => { const h = hoursLeft(i.due_at); const open = i.status === "open" || i.status === "in_progress"; return (
            <Card key={i.id}>
              <div className="flex flex-wrap items-start justify-between gap-3">
                <div className="min-w-0"><div className="flex flex-wrap items-center gap-2"><h3 className="text-[16px] font-semibold text-navy-950">{i.title}</h3><Badge status={i.status} />{open && <span className={`rounded-full px-2.5 py-1 text-[11.5px] font-semibold ${h < 0 ? "bg-coral text-white" : h < 6 ? "bg-coral/15 text-coral" : "bg-amber-500/15 text-amber-ink"}`}>{h < 0 ? `${-h} h de retard` : `${h} h restantes`}</span>}</div>
                  <p className="mt-1 text-[13.5px] text-ink-600"><Link href={`/admin/clients/${i.client_id}`} className="font-medium text-navy-900 underline">{m.client[i.client_id]?.name}</Link>{i.site_id && m.site[i.site_id] ? ` · ${m.site[i.site_id].name}` : ""} · signalé par {i.reported_by === "client" ? "le client" : i.reported_by === "team" ? "l'équipe" : "le bureau"} le {fmtDateTime(i.reported_at)}</p>
                  {i.description && <p className="mt-2 whitespace-pre-wrap text-[14px] text-ink-700">{i.description}</p>}
                  {i.resolution && <p className="mt-2 rounded-xl bg-leaf/10 p-3 text-[13.5px] text-navy-950"><strong>Résolution :</strong> {i.resolution}</p>}
                  {i.visit_id && <Link href={`/admin/passages/${i.visit_id}`} className="mt-2 inline-block text-[13px] font-semibold text-amber-ink">Voir le passage →</Link>}
                </div>
                {open && <div className="flex flex-wrap gap-2">{i.status === "open" && <ActionButton action={setIssueStatus.bind(null, i.id, "in_progress", undefined)} className="btn btn-dark">Prise en charge</ActionButton>}<Link href={`/admin/passages/nouveau?site=${i.site_id ?? ""}`} className="btn btn-ghost !min-h-[38px] !px-3.5 !py-1.5 !text-[13px]">Planifier la reprise</Link></div>}
              </div>
              {open && <form action={resolveIssueForm} className="mt-4 grid gap-3 border-t border-line pt-4 sm:grid-cols-[1fr_auto_auto]"><input type="hidden" name="id" value={i.id} /><Input name="resolution" placeholder="Ce qui a été fait (apparaît dans le portail du client)" required /><Select name="status" defaultValue="fixed"><option value="fixed">Corrigé</option><option value="credited">Corrigé + passage crédité</option><option value="dismissed">Classé sans suite</option></Select><SubmitButton className="btn btn-primary">Clore</SubmitButton></form>}
            </Card>); })}
        </div>
        <Card title="Signaler un problème">
          <form action={createIssueForm} className="space-y-3">
            <Field label="Client"><Select name="client_id" required defaultValue=""><option value="" disabled>Choisir…</option>{m.clients.map((c) => <option key={c.id} value={c.id}>{c.name}</option>)}</Select></Field>
            <Field label="Site (facultatif)"><Select name="site_id" defaultValue=""><option value="">—</option>{m.sites.map((x) => <option key={x.id} value={x.id}>{m.client[x.client_id]?.name} · {x.name}</option>)}</Select></Field>
            <Field label="Titre"><Input name="title" required /></Field>
            <Field label="Détails"><Textarea name="description" rows={3} /></Field>
            <Field label="Signalé par"><Select name="reported_by" defaultValue="client"><option value="client">Le client</option><option value="team">L'équipe</option><option value="office">Le bureau</option></Select></Field>
            <label className="flex items-center gap-2 text-[13.5px] text-ink-700"><input type="checkbox" name="notify" value="1" defaultChecked className="accent-navy-900" />Envoyer l'accusé de réception au client</label>
            <SubmitButton>Ouvrir le problème</SubmitButton>
          </form>
        </Card>
      </div>
    </>
  );
}
