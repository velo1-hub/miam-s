import { randomUUID } from "node:crypto";
import type { DB, Lead, Booking, Review, Repo, TableName, TableTypes } from "./types";
import { applyList } from "./file";

/** In-memory store with the same shape as the file and Supabase adapters. Used by tests and by the demo seed preview. */
export function memoryDB(): DB {
  const data: Record<string, { id: string }[]> = {};
  const rows = (n: string) => (data[n] ??= []);
  function repo<N extends TableName>(name: N): Repo<TableTypes[N]> {
    type T = TableTypes[N];
    return {
      async list(opts) { return applyList(rows(name) as unknown as T[], opts); },
      async get(id) { return (rows(name) as unknown as T[]).find((r) => r.id === id) ?? null; },
      async insert(row) { const r = { ...row, id: row.id ?? randomUUID(), created_at: new Date().toISOString() } as unknown as T; rows(name).unshift(r); return r; },
      async update(id, patch) { const list = rows(name) as unknown as T[]; const i = list.findIndex((r) => r.id === id); if (i < 0) return null; const clean = Object.fromEntries(Object.entries(patch).filter(([, v]) => v !== undefined)); list[i] = { ...list[i], ...clean, updated_at: new Date().toISOString() } as T; return list[i]; },
      async remove(id) { const list = rows(name); const i = list.findIndex((r) => r.id === id); if (i < 0) return false; list.splice(i, 1); return true; },
    };
  }
  return {
    async createLead(l) { const lead: Lead = { ...l, id: randomUUID(), created_at: new Date().toISOString(), status: "new" }; rows("leads").unshift(lead); return lead; },
    async listLeads(limit = 200) { return (rows("leads") as Lead[]).slice(0, limit); },
    async createBooking(b) { const bk: Booking = { ...b, id: randomUUID(), created_at: new Date().toISOString() }; rows("bookings").unshift(bk); return bk; },
    async listBookings({ from, to, limit = 500 } = {}) { return (rows("bookings") as Booking[]).filter((b) => (!from || b.date >= from) && (!to || b.date <= to)).slice(0, limit); },
    async findBooking(ref, email) { return (rows("bookings") as Booking[]).find((b) => b.ref === ref.toUpperCase() && b.email.toLowerCase() === email.toLowerCase()) ?? null; },
    async cancelBooking(ref, email) { const b = (rows("bookings") as Booking[]).find((x) => x.ref === ref.toUpperCase() && x.email.toLowerCase() === email.toLowerCase()); if (!b) return null; b.status = "cancelled"; return b; },
    async listReviews() { return rows("reviews") as Review[]; },
    table: repo,
  };
}
