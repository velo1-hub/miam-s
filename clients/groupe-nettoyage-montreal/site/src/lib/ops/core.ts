import type { DB, Settings, Event } from "@/lib/db/types";
import { BIZ } from "@/content/business";
import { todayISO, addDays, dayOfWeek } from "@/lib/availability";

export { todayISO, addDays, dayOfWeek };
export const nowISO = () => new Date().toISOString();
export const money = (n: number) => new Intl.NumberFormat("fr-CA", { style: "currency", currency: "CAD", maximumFractionDigits: 2 }).format(n);
export const round2 = (n: number) => Math.round(n * 100) / 100;
export const fmtDate = (iso: string, opts: Intl.DateTimeFormatOptions = { weekday: "short", day: "numeric", month: "short" }) => new Date(`${iso.slice(0, 10)}T12:00:00`).toLocaleDateString("fr-CA", opts);
export const fmtDateTime = (iso: string) => new Date(iso).toLocaleString("fr-CA", { day: "numeric", month: "short", hour: "2-digit", minute: "2-digit", timeZone: "America/Toronto" });
export const DAYS_FR = ["Dim", "Lun", "Mar", "Mer", "Jeu", "Ven", "Sam"];
export const DAYS_FR_LONG = ["dimanche", "lundi", "mardi", "mercredi", "jeudi", "vendredi", "samedi"];
export const monthStart = (iso: string) => `${iso.slice(0, 7)}-01`;
export function monthEnd(iso: string) { const d = new Date(`${iso.slice(0, 7)}-01T12:00:00Z`); d.setUTCMonth(d.getUTCMonth() + 1); d.setUTCDate(0); return d.toISOString().slice(0, 10); }
export function weekStart(iso: string) { const d = new Date(`${iso}T12:00:00Z`); const dow = (d.getUTCDay() + 6) % 7; d.setUTCDate(d.getUTCDate() - dow); return d.toISOString().slice(0, 10); }
export const addMinutesTo = (hhmm: string, mins: number) => { const [h, m] = hhmm.split(":").map(Number); const t = h * 60 + m + mins; return `${String(Math.floor(t / 60) % 24).padStart(2, "0")}:${String(t % 60).padStart(2, "0")}`; };

export const DEFAULT_SETTINGS: Omit<Settings, "id" | "created_at"> = {
  company_name: BIZ.legalName, company_address: `${BIZ.address.street}, ${BIZ.address.city} (${BIZ.address.region}) ${BIZ.address.postal}`, company_phone: BIZ.phoneDisplay, company_email: BIZ.email,
  neq: null, gst_number: null, qst_number: null, gst_rate: 5, qst_rate: 9.975, payment_terms_days: 30, quote_validity_days: 30, reminder_hours_before: 24,
  quote_prefix: "SOU", invoice_prefix: "FAC", seq_quote: 0, seq_invoice: 0, default_start_time: "18:00", report_footer: "Un oubli? Répondez à ce courriel dans les 24 heures et nous revenons sans frais.",
};
export async function getSettings(db: DB): Promise<Settings> {
  const s = await db.table("settings").get("default");
  if (s) return { ...DEFAULT_SETTINGS, ...s };
  return db.table("settings").insert({ ...DEFAULT_SETTINGS, id: "default" } as never);
}
/** Sequential document numbers: FAC-2026-0001. */
export async function nextNumber(db: DB, kind: "quote" | "invoice") {
  const s = await getSettings(db);
  const seqKey = kind === "quote" ? "seq_quote" : "seq_invoice"; const n = (s[seqKey] ?? 0) + 1;
  await db.table("settings").update("default", { [seqKey]: n } as Partial<Settings>);
  return `${kind === "quote" ? s.quote_prefix : s.invoice_prefix}-${new Date().getFullYear()}-${String(n).padStart(4, "0")}`;
}
export async function logEvent(db: DB, e: Omit<Event, "id" | "created_at">) { try { await db.table("events").insert(e); } catch (err) { console.error("[events]", err); } }
export const taxes = (subtotal: number, s: Pick<Settings, "gst_rate" | "qst_rate">) => { const gst = round2(subtotal * s.gst_rate / 100); const qst = round2(subtotal * s.qst_rate / 100); return { gst, qst, total: round2(subtotal + gst + qst) }; };
export const token = (len = 24) => { const a = "abcdefghijkmnpqrstuvwxyz23456789"; let s = ""; const bytes = crypto.getRandomValues(new Uint8Array(len)); for (const b of bytes) s += a[b % a.length]; return s; };
