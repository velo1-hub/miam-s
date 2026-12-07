import Link from "next/link";
import { getDB } from "@/lib/db";
import { requireSession } from "@/lib/ops/session";
import { addDays, fmtDate, todayISO } from "@/lib/ops/core";
import { maps } from "@/lib/ops/queries";
import { Badge, Empty, PageHeader } from "@/components/admin/ui";

export const dynamic = "force-dynamic";

export default async function MyVisits() {
  const s = await requireSession(); const db = getDB(); const m = await maps(db); const today = todayISO();
  const all = (await db.table("visits").list({ range: { col: "date", from: today, to: addDays(today, 14) } })).filter((v) => s.role === "cleaner" ? v.staff_ids.includes(s.sub) : true).filter((v) => v.status !== "cancelled").sort((a, b) => `${a.date}${a.start}`.localeCompare(`${b.date}${b.start}`));
  const groups = Object.entries(all.reduce<Record<string, typeof all>>((acc, v) => { (acc[v.date] ??= []).push(v); return acc; }, {}));
  return (
    <>
      <PageHeader title={s.role === "cleaner" ? `Mes passages` : "Passages à venir"} sub={s.role === "cleaner" ? "Vos deux prochaines semaines. Ouvrez un passage pour cocher la liste et ajouter les photos." : "Tous les passages des 14 prochains jours, toutes équipes confondues."} />
      {groups.length === 0 ? <Empty title="Rien de planifié" sub="Les passages apparaissent ici dès qu'ils vous sont assignés." /> : groups.map(([date, vs]) => (
        <section key={date} className="mb-6">
          <h2 className={`mb-2 text-[13px] font-semibold uppercase tracking-wider ${date === today ? "text-amber-ink" : "text-ink-500"}`}>{date === today ? "Aujourd'hui · " : ""}{fmtDate(date, { weekday: "long", day: "numeric", month: "long" })}</h2>
          <ul className="space-y-2">{vs.map((v) => { const site = m.site[v.site_id]; return (
            <li key={v.id}><Link href={`/admin/passages/${v.id}`} className="card flex items-center gap-4 p-4 hover:shadow-lift">
              <div className="w-[96px] shrink-0"><p className="font-display text-[18px] font-semibold text-navy-950">{v.start}</p><p className="text-[12px] text-ink-500">jusqu'à {v.end}</p></div>
              <div className="min-w-0 flex-1"><p className="truncate text-[15px] font-semibold text-navy-950">{site?.name}</p><p className="truncate text-[13px] text-ink-500">{site?.address}</p>{site?.access_notes && <p className="mt-1 truncate text-[12px] text-amber-ink">{site.access_notes}</p>}</div>
              <Badge status={v.status} />
            </Link></li>); })}</ul>
        </section>
      ))}
    </>
  );
}
