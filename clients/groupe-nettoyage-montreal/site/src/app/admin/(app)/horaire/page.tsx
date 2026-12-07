import Link from "next/link";
import { getDB } from "@/lib/db";
import { requireSession } from "@/lib/ops/session";
import { addDays, DAYS_FR, fmtDate, todayISO, weekStart } from "@/lib/ops/core";
import { maps, initials } from "@/lib/ops/queries";
import { Badge, PageHeader } from "@/components/admin/ui";
import { ActionButton } from "@/components/admin/client";
import { generateAllVisits } from "../actions";
import { can } from "@/lib/ops/auth";

export const dynamic = "force-dynamic";

export default async function Schedule({ searchParams }: { searchParams: Promise<{ w?: string; staff?: string }> }) {
  const s = await requireSession(); const sp = await searchParams; const db = getDB(); const m = await maps(db);
  const today = todayISO(); const start = weekStart(sp.w && /^\d{4}-\d{2}-\d{2}$/.test(sp.w) ? sp.w : today); const end = addDays(start, 6);
  const staffFilter = sp.staff || (s.role === "cleaner" ? s.sub : "");
  const visits = (await db.table("visits").list({ range: { col: "date", from: start, to: end } })).filter((v) => !staffFilter || v.staff_ids.includes(staffFilter)).sort((a, b) => a.start.localeCompare(b.start));
  const days = Array.from({ length: 7 }, (_, i) => addDays(start, i));
  const q = (w: string) => `/admin/horaire?w=${w}${staffFilter ? `&staff=${staffFilter}` : ""}`;
  const bookings = can.manage(s.role) ? await db.table("bookings").list({ range: { col: "date", from: start, to: end } }) : [];
  return (
    <>
      <PageHeader title="Horaire" sub={`Semaine du ${fmtDate(start, { day: "numeric", month: "long" })} au ${fmtDate(end, { day: "numeric", month: "long", year: "numeric" })} · ${visits.length} passage(s)`}
        actions={<>
          <div className="flex items-center gap-1 rounded-full border border-line bg-white p-1"><Link href={q(addDays(start, -7))} className="rounded-full px-3 py-1.5 text-[13px] font-semibold hover:bg-sand-100">←</Link><Link href={q(today)} className="rounded-full px-3 py-1.5 text-[13px] font-semibold hover:bg-sand-100">Aujourd'hui</Link><Link href={q(addDays(start, 7))} className="rounded-full px-3 py-1.5 text-[13px] font-semibold hover:bg-sand-100">→</Link></div>
          {can.manage(s.role) && <><ActionButton action={generateAllVisits} className="btn btn-ghost">Compléter l'horaire</ActionButton><Link href="/admin/passages/nouveau" className="btn btn-primary !min-h-[42px] !py-2">Passage ponctuel</Link></>}
        </>} />
      {can.manage(s.role) && <div className="mb-4 flex flex-wrap gap-2"><Link href={`/admin/horaire?w=${start}`} className={`chip ${!staffFilter ? "chip-on" : ""}`}>Toute l'équipe</Link>{m.staff.filter((x) => x.active && x.role !== "owner").map((x) => <Link key={x.id} href={`/admin/horaire?w=${start}&staff=${x.id}`} className={`chip ${staffFilter === x.id ? "chip-on" : ""}`}><span className="mr-1.5 inline-block h-2.5 w-2.5 rounded-full" style={{ background: x.color }} />{x.name}</Link>)}</div>}
      <div className="grid gap-3 md:grid-cols-7">
        {days.map((d) => {
          const dv = visits.filter((v) => v.date === d); const dow = new Date(`${d}T12:00:00Z`).getUTCDay(); const isToday = d === today; const wt = bookings.filter((b) => b.date === d && b.status === "confirmed");
          return (
            <div key={d} className={`rounded-2xl border ${isToday ? "border-amber-500 bg-white" : "border-line bg-white/70"} p-2.5 md:min-h-[420px]`}>
              <div className="mb-2 flex items-baseline justify-between px-1"><p className={`text-[12px] font-semibold uppercase tracking-wider ${isToday ? "text-amber-ink" : "text-ink-500"}`}>{DAYS_FR[dow]}</p><p className={`font-display text-[20px] font-semibold ${isToday ? "text-navy-950" : "text-ink-700"}`}>{Number(d.slice(8))}</p></div>
              <div className="space-y-2">
                {wt.map((b) => <Link key={b.id} href="/admin/visites" className="block rounded-xl border border-dashed border-teal-600/40 bg-teal-100/40 p-2.5 text-[12.5px]"><p className="font-semibold text-teal-600">Visite d'évaluation · {b.slot_start}</p><p className="truncate text-ink-700">{b.company || b.name}</p></Link>)}
                {dv.map((v) => { const site = m.site[v.site_id]; const team = v.staff_ids.map((id) => m.staffById[id]).filter(Boolean); return (
                  <Link key={v.id} href={`/admin/passages/${v.id}`} className={`block rounded-xl border p-2.5 text-[12.5px] transition-shadow hover:shadow-soft ${v.status === "done" ? "border-leaf/30 bg-leaf/5" : v.status === "missed" ? "border-coral/40 bg-coral/5" : v.status === "in_progress" ? "border-amber-500/50 bg-amber-500/10" : v.status === "cancelled" ? "border-line bg-sand-50 opacity-60" : "border-line bg-white"}`}>
                    <div className="flex items-center justify-between gap-2"><p className="font-semibold text-navy-950">{v.start}</p><div className="flex -space-x-1.5">{team.map((st) => <span key={st.id} title={st.name} className="flex h-5 w-5 items-center justify-center rounded-full border border-white text-[9px] font-semibold text-white" style={{ background: st.color }}>{initials(st.name)}</span>)}{team.length === 0 && <span className="rounded-full bg-coral/15 px-1.5 text-[10px] font-semibold text-coral">non assigné</span>}</div></div>
                    <p className="mt-0.5 truncate font-medium text-navy-950">{site?.name ?? "Site"}</p><p className="truncate text-ink-500">{m.client[v.client_id]?.name}</p>
                    {v.one_off && <p className="mt-1 text-[11px] font-semibold uppercase tracking-wider text-amber-ink">{v.label ?? "Ponctuel"}</p>}
                    {v.status !== "scheduled" && <div className="mt-1.5"><Badge status={v.status} /></div>}
                  </Link>); })}
                {dv.length === 0 && wt.length === 0 && <p className="px-1 py-6 text-center text-[12px] text-ink-500">—</p>}
              </div>
            </div>);
        })}
      </div>
    </>
  );
}
