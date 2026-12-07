import { promises as fs } from "node:fs";
import path from "node:path";
import { randomUUID } from "node:crypto";
import type { DB, Lead, Booking, Review, ListOpts, Repo, TableName, TableTypes } from "./types";

type Data = Record<string, Record<string, unknown>[]>;
// On Vercel the project directory is read-only; fall back to /tmp (ephemeral). Set SUPABASE_* for real persistence.
const FILE = process.env.GNM_DB_FILE ?? (process.env.VERCEL ? path.join("/tmp", "gnm-db.json") : path.join(process.cwd(), ".data", "db.json"));
let queue: Promise<unknown> = Promise.resolve();

async function read(): Promise<Data> {
  try { return JSON.parse(await fs.readFile(FILE, "utf8")) as Data; } catch { return {}; }
}
async function write(d: Data) { await fs.mkdir(path.dirname(FILE), { recursive: true }); await fs.writeFile(FILE, JSON.stringify(d, null, 2)); }
function tx<T>(fn: (d: Data) => Promise<T> | T): Promise<T> {
  const p = queue.then(async () => { const d = await read(); const r = await fn(d); await write(d); return r; });
  queue = p.catch(() => undefined); return p;
}
const rows = (d: Data, name: string) => (d[name] ??= []);

export function applyList<T extends { id: string }>(all: T[], opts: ListOpts<T> = {}): T[] {
  let out = all;
  if (opts.where) out = out.filter((r) => Object.entries(opts.where!).every(([k, v]) => v === undefined || (r as Record<string, unknown>)[k] === v));
  if (opts.range) { const { col, from, to } = opts.range; out = out.filter((r) => { const v = String((r as Record<string, unknown>)[col] ?? ""); return (!from || v >= from) && (!to || v <= to); }); }
  if (opts.orderBy) { const k = opts.orderBy; out = [...out].sort((a, b) => { const x = (a as Record<string, unknown>)[k] as string | number, y = (b as Record<string, unknown>)[k] as string | number; return (x > y ? 1 : x < y ? -1 : 0) * (opts.desc ? -1 : 1); }); }
  if (opts.limit) out = out.slice(0, opts.limit);
  return out;
}

function repo<N extends TableName>(name: N): Repo<TableTypes[N]> {
  type T = TableTypes[N];
  return {
    async list(opts) { return applyList(rows(await read(), name) as unknown as T[], opts); },
    async get(id) { return (rows(await read(), name) as unknown as T[]).find((r) => r.id === id) ?? null; },
    async insert(row) { return tx((d) => { const r = { ...row, id: row.id ?? randomUUID(), created_at: new Date().toISOString() } as unknown as T; rows(d, name).unshift(r as unknown as Record<string, unknown>); return r; }); },
    async update(id, patch) { return tx((d) => { const list = rows(d, name) as unknown as T[]; const i = list.findIndex((r) => r.id === id); if (i < 0) return null; const clean = Object.fromEntries(Object.entries(patch).filter(([, v]) => v !== undefined)); list[i] = { ...list[i], ...clean, updated_at: new Date().toISOString() } as T; return list[i]; }); },
    async remove(id) { return tx((d) => { const list = rows(d, name); const i = list.findIndex((r) => r.id === id); if (i < 0) return false; list.splice(i, 1); return true; }); },
  };
}

export const fileDB: DB = {
  async createLead(l) { return tx((d) => { const lead: Lead = { ...l, id: randomUUID(), created_at: new Date().toISOString(), status: "new" }; rows(d, "leads").unshift(lead as unknown as Record<string, unknown>); return lead; }); },
  async listLeads(limit = 200) { return (rows(await read(), "leads") as unknown as Lead[]).slice(0, limit); },
  async createBooking(b) { return tx((d) => { const bk: Booking = { ...b, id: randomUUID(), created_at: new Date().toISOString() }; rows(d, "bookings").unshift(bk as unknown as Record<string, unknown>); return bk; }); },
  async listBookings({ from, to, limit = 500 } = {}) {
    return (rows(await read(), "bookings") as unknown as Booking[]).filter((b) => (!from || b.date >= from) && (!to || b.date <= to)).slice(0, limit);
  },
  async findBooking(ref, email) { return (rows(await read(), "bookings") as unknown as Booking[]).find((b) => b.ref === ref.toUpperCase() && b.email.toLowerCase() === email.toLowerCase()) ?? null; },
  async cancelBooking(ref, email) {
    return tx((d) => { const b = (rows(d, "bookings") as unknown as Booking[]).find((x) => x.ref === ref.toUpperCase() && x.email.toLowerCase() === email.toLowerCase()); if (!b) return null; b.status = "cancelled"; return b; });
  },
  async listReviews() { return rows(await read(), "reviews") as unknown as Review[]; },
  table: repo,
};
