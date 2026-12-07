import { getDB } from "@/lib/db";
import type { TableName } from "@/lib/db/types";
export const dynamic = "force-dynamic";
const ALLOWED: TableName[] = ["clients", "sites", "contracts", "visits", "invoices", "leads", "issues", "quotes", "bookings"];

/** CSV export of one table (session required by the middleware). Nested values are JSON-encoded. */
export async function GET(req: Request) {
  const t = new URL(req.url).searchParams.get("table") as TableName | null;
  if (!t || !ALLOWED.includes(t)) return new Response("table", { status: 400 });
  const rows = (await getDB().table(t).list({ limit: 10000 })) as unknown as Record<string, unknown>[];
  const keys = Array.from(rows.reduce((s, r) => { Object.keys(r).forEach((k) => s.add(k)); return s; }, new Set<string>()));
  const cell = (v: unknown) => { const s = v == null ? "" : typeof v === "object" ? JSON.stringify(v) : String(v); return `"${s.replace(/"/g, '""')}"`; };
  const csv = "﻿" + [keys.join(","), ...rows.map((r) => keys.map((k) => cell(r[k])).join(","))].join("\r\n");
  return new Response(csv, { headers: { "content-type": "text/csv; charset=utf-8", "content-disposition": `attachment; filename="${t}-${new Date().toISOString().slice(0, 10)}.csv"` } });
}
