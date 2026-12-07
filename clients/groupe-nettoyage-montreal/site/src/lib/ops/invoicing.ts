import type { Client, Contract, DB, Invoice, InvoiceLine, Settings, Visit } from "@/lib/db/types";
import { addDays, fmtDate, getSettings, logEvent, monthEnd, monthStart, nextNumber, round2, taxes } from "./core";

export function buildLines(contracts: Contract[], visits: Visit[], sites: Record<string, string>): InvoiceLine[] {
  const lines: InvoiceLine[] = [];
  for (const c of contracts) {
    const done = visits.filter((v) => v.contract_id === c.id && v.status === "done");
    const name = sites[c.site_id] ?? c.site_id;
    if (c.billing === "monthly") lines.push({ label: `${name} · ${c.frequency_label} · forfait mensuel`, qty: 1, unit: c.monthly, amount: round2(c.monthly) });
    else if (done.length) lines.push({ label: `${name} · ${done.length} passage${done.length > 1 ? "s" : ""} effectué${done.length > 1 ? "s" : ""}`, qty: done.length, unit: c.per_visit, amount: round2(done.length * c.per_visit) });
  }
  return lines;
}
export function totals(lines: InvoiceLine[], s: Pick<Settings, "gst_rate" | "qst_rate">, credit = 0) {
  const subtotal = round2(lines.reduce((a, l) => a + l.amount, 0) - credit);
  return { subtotal, ...taxes(subtotal, s) };
}
/** One invoice per client for a month: monthly agreements flat, per-visit agreements by visits done. */
export async function invoiceClientMonth(db: DB, client: Client, month: string): Promise<Invoice | null> {
  const ps = monthStart(month), pe = monthEnd(month);
  const dup = (await db.table("invoices").list({ where: { client_id: client.id, period_start: ps } as Partial<Invoice> })).find((i) => i.status !== "void");
  if (dup) return null;
  const contracts = (await db.table("contracts").list({ where: { client_id: client.id } })).filter((c) => c.status !== "ended" || (c.end_date ?? "") >= ps);
  const visits = await db.table("visits").list({ where: { client_id: client.id }, range: { col: "date", from: ps, to: pe } });
  const sites = Object.fromEntries((await db.table("sites").list({ where: { client_id: client.id } })).map((s) => [s.id, s.name]));
  const oneOffs = visits.filter((v) => v.one_off && v.status === "done");
  const lines = buildLines(contracts, visits, sites);
  for (const v of oneOffs) lines.push({ label: `${sites[v.site_id] ?? ""} · ${v.label ?? "Passage ponctuel"} · ${fmtDate(v.date)}`, qty: 1, unit: 0, amount: 0 });
  if (!lines.length) return null;
  const s = await getSettings(db); const t = totals(lines, s);
  const inv = await db.table("invoices").insert({ number: await nextNumber(db, "invoice"), client_id: client.id, period_start: ps, period_end: pe, lines, ...t, status: "draft", due_date: addDays(pe, client.payment_terms_days ?? s.payment_terms_days) });
  await logEvent(db, { type: "invoice.created", entity_type: "invoice", entity_id: inv.id, summary: `Facture ${inv.number} créée pour ${client.name}`, actor: "system" });
  return inv;
}
export async function invoiceAllClients(db: DB, month: string) {
  const clients = (await db.table("clients").list()).filter((c) => c.status === "active" || c.status === "paused");
  const out: Invoice[] = []; for (const c of clients) { const i = await invoiceClientMonth(db, c, month); if (i) out.push(i); }
  return out;
}
export async function flagOverdue(db: DB, today: string) {
  const sent = await db.table("invoices").list({ where: { status: "sent" } });
  let n = 0; for (const i of sent) if (i.due_date < today) { await db.table("invoices").update(i.id, { status: "overdue" }); n++; }
  return n;
}
