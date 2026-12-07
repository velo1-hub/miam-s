import type { Contract, DB, Visit, VisitTask } from "@/lib/db/types";
import { SERVICES, type ServiceId } from "@/content/services";
import { addDays, addMinutesTo, dayOfWeek } from "./core";

/** Every date in [from, to] on which a contract runs. Pure, so it is unit-tested. */
export function occurrences(c: Pick<Contract, "days" | "start_date" | "end_date" | "status">, from: string, to: string): string[] {
  if (c.status !== "active" || !c.days.length) return [];
  const start = c.start_date > from ? c.start_date : from;
  const end = c.end_date && c.end_date < to ? c.end_date : to;
  const out: string[] = [];
  for (let d = start; d <= end; d = addDays(d, 1)) if (c.days.includes(dayOfWeek(d))) out.push(d);
  return out;
}
export const frequencyLabel = (days: number[]) => days.length >= 5 ? `${days.length} passages / semaine` : days.length === 1 ? "1 passage / semaine" : `${days.length} passages / semaine`;
export const visitsPerMonth = (days: number[]) => Math.round(days.length * 52 / 12 * 10) / 10;
export const defaultTasks = (service: string): string[] => SERVICES.find((s) => s.id === (service as ServiceId))?.included.fr.slice(0, 8) ?? [];
export const toTasks = (labels: string[]): VisitTask[] => labels.filter(Boolean).map((label) => ({ label, done: false }));

/** Create the missing visits of one contract in a window. Idempotent on (contract, date). */
export async function generateVisits(db: DB, c: Contract, from: string, to: string): Promise<Visit[]> {
  const existing = await db.table("visits").list({ where: { contract_id: c.id } as Partial<Visit>, range: { col: "date", from, to } });
  const have = new Set(existing.map((v) => v.date));
  const created: Visit[] = [];
  for (const date of occurrences(c, from, to)) {
    if (have.has(date)) continue;
    created.push(await db.table("visits").insert({ contract_id: c.id, client_id: c.client_id, site_id: c.site_id, date, start: c.start_time, end: addMinutesTo(c.start_time, Math.round(c.duration_h * 60)), staff_ids: c.staff_ids, status: "scheduled", tasks: toTasks(c.tasks), photos: [], one_off: false }));
  }
  return created;
}
export async function generateAll(db: DB, from: string, to: string) {
  const contracts = await db.table("contracts").list({ where: { status: "active" } });
  let n = 0; for (const c of contracts) n += (await generateVisits(db, c, from, to)).length;
  return n;
}
/** Scheduled visits whose date is past and were never started are flagged as missed, so the dashboard shows them. */
export async function flagMissed(db: DB, today: string) {
  const late = (await db.table("visits").list({ where: { status: "scheduled" }, range: { col: "date", to: addDays(today, -1) } }));
  for (const v of late) await db.table("visits").update(v.id, { status: "missed" });
  return late.length;
}
