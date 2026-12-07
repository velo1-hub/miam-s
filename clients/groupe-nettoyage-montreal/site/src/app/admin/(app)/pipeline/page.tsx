import Link from "next/link";
import { getDB } from "@/lib/db";
import { requireSession } from "@/lib/ops/session";
import { fmtDate, money, todayISO } from "@/lib/ops/core";
import { STAGES } from "@/lib/ops/pipeline";
import { maps } from "@/lib/ops/queries";
import { PageHeader } from "@/components/admin/ui";

export const dynamic = "force-dynamic";

export default async function Pipeline({ searchParams }: { searchParams: Promise<{ q?: string; archive?: string }> }) {
  await requireSession(["owner", "manager"]); const sp = await searchParams; const db = getDB(); const m = await maps(db); const today = todayISO();
  const q = (sp.q ?? "").toLowerCase();
  const leads = (await db.table("leads").list({ limit: 1000 })).filter((l) => !q || `${l.name} ${l.company ?? ""} ${l.email} ${l.message ?? ""}`.toLowerCase().includes(q));
  const stages = sp.archive ? STAGES : STAGES.filter((s) => s.id !== "lost");
  const total = leads.filter((l) => !["won", "lost"].includes(l.status)).reduce((a, l) => a + (l.value_monthly ?? 0), 0);
  return (
    <>
      <PageHeader title="Pipeline des ventes" sub={`${leads.filter((l) => !["won", "lost"].includes(l.status)).length} demandes actives · ${money(total)} / mois en jeu. Chaque demande du site, de l'assistant ou d'une visite réservée arrive ici automatiquement.`}
        actions={<><form className="flex gap-2"><input name="q" defaultValue={sp.q ?? ""} placeholder="Rechercher…" className="field !min-h-[42px] !py-2" /><button className="btn btn-ghost !min-h-[42px] !py-2">OK</button></form><Link href={sp.archive ? "/admin/pipeline" : "/admin/pipeline?archive=1"} className="btn btn-ghost !min-h-[42px] !py-2">{sp.archive ? "Masquer les perdus" : "Voir les perdus"}</Link></>} />
      <div className="-mx-4 overflow-x-auto px-4 pb-4 sm:mx-0 sm:px-0">
        <div className="grid min-w-[1100px] gap-3" style={{ gridTemplateColumns: `repeat(${stages.length}, minmax(0, 1fr))` }}>
          {stages.map((st) => { const ls = leads.filter((l) => l.status === st.id).sort((a, b) => (a.next_action_at ?? "9").localeCompare(b.next_action_at ?? "9")); return (
            <div key={st.id} className="rounded-2xl bg-white/70 p-2.5 ring-1 ring-line">
              <div className="mb-2 flex items-baseline justify-between px-1"><p className="text-[12px] font-semibold uppercase tracking-wider text-ink-700">{st.label}</p><span className="rounded-full bg-sand-100 px-2 py-0.5 text-[11.5px] font-semibold text-ink-600">{ls.length}</span></div>
              <p className="mb-2 px-1 text-[11px] text-ink-500">{st.hint}</p>
              <div className="space-y-2">{ls.map((l) => { const late = l.next_action_at && l.next_action_at.slice(0, 10) < today; return (
                <Link key={l.id} href={`/admin/pipeline/${l.id}`} className={`block rounded-xl border bg-white p-3 text-[13px] transition-shadow hover:shadow-soft ${late ? "border-coral/50" : "border-line"}`}>
                  <p className="truncate font-semibold text-navy-950">{l.company || l.name}</p>
                  <p className="truncate text-ink-500">{l.company ? l.name + " · " : ""}{m.serviceName(l.service ?? "")}</p>
                  {l.value_monthly ? <p className="mt-1 text-[12.5px] font-semibold text-navy-900">{money(l.value_monthly)} / mois</p> : null}
                  <div className="mt-2 flex items-center justify-between text-[11.5px]"><span className="rounded-full bg-sand-100 px-2 py-0.5 text-ink-600">{l.source ?? l.type}</span>{l.next_action_at && <span className={late ? "font-semibold text-coral" : "text-ink-500"}>{late ? "En retard · " : ""}{fmtDate(l.next_action_at)}</span>}</div>
                </Link>); })}{ls.length === 0 && <p className="px-1 py-8 text-center text-[12px] text-ink-500">—</p>}</div>
            </div>); })}
        </div>
      </div>
    </>
  );
}
