import { createClient } from "@supabase/supabase-js";
import { randomUUID } from "node:crypto";
import type { DB, Repo, TableName, TableTypes } from "./types";

export function supabaseDB(url: string, key: string): DB {
  const sb = createClient(url, key, { auth: { persistSession: false } });
  const fail = (e: { message: string } | null) => { if (e) throw new Error(e.message); };
  function repo<N extends TableName>(name: N): Repo<TableTypes[N]> {
    type T = TableTypes[N];
    return {
      async list(opts = {}) {
        let q = sb.from(name).select("*");
        if (opts.where) for (const [k, v] of Object.entries(opts.where)) if (v !== undefined) q = v === null ? q.is(k, null) : q.eq(k, v as never);
        if (opts.range) { if (opts.range.from) q = q.gte(opts.range.col, opts.range.from); if (opts.range.to) q = q.lte(opts.range.col, opts.range.to); }
        q = q.order(opts.orderBy ?? "created_at", { ascending: opts.orderBy ? !opts.desc : false });
        if (opts.limit) q = q.limit(opts.limit);
        const { data, error } = await q; fail(error); return (data ?? []) as T[];
      },
      async get(id) { const { data } = await sb.from(name).select("*").eq("id", id).maybeSingle(); return (data as T) ?? null; },
      async insert(row) { const { data, error } = await sb.from(name).insert({ ...row, id: row.id ?? randomUUID() }).select().single(); fail(error); return data as T; },
      async update(id, patch) { const clean = Object.fromEntries(Object.entries(patch).filter(([, v]) => v !== undefined)); const { data, error } = await sb.from(name).update({ ...clean, updated_at: new Date().toISOString() }).eq("id", id).select().maybeSingle(); fail(error); return (data as T) ?? null; },
      async remove(id) { const { error } = await sb.from(name).delete().eq("id", id); fail(error); return true; },
    };
  }
  return {
    async createLead(l) { const row = { ...l, id: randomUUID(), status: "new" }; const { data, error } = await sb.from("leads").insert(row).select().single(); fail(error); return data; },
    async listLeads(limit = 200) { const { data, error } = await sb.from("leads").select("*").order("created_at", { ascending: false }).limit(limit); fail(error); return data ?? []; },
    async createBooking(b) { const { data, error } = await sb.from("bookings").insert({ ...b, id: randomUUID() }).select().single(); fail(error); return data; },
    async listBookings({ from, to, limit = 500 } = {}) {
      let q = sb.from("bookings").select("*").order("date").limit(limit);
      if (from) q = q.gte("date", from); if (to) q = q.lte("date", to);
      const { data, error } = await q; fail(error); return data ?? [];
    },
    async findBooking(ref, email) { const { data } = await sb.from("bookings").select("*").eq("ref", ref.toUpperCase()).ilike("email", email).maybeSingle(); return data ?? null; },
    async cancelBooking(ref, email) { const { data } = await sb.from("bookings").update({ status: "cancelled" }).eq("ref", ref.toUpperCase()).ilike("email", email).select().maybeSingle(); return data ?? null; },
    async listReviews() { const { data } = await sb.from("reviews").select("*").eq("published", true).order("date", { ascending: false }); return data ?? []; },
    table: repo,
  };
}
