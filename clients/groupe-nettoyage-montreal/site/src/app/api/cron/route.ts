import { NextResponse } from "next/server";
import { getDB } from "@/lib/db";
import { addDays, logEvent, monthStart, todayISO } from "@/lib/ops/core";
import { flagMissed, generateAll } from "@/lib/ops/scheduling";
import { flagOverdue, invoiceAllClients } from "@/lib/ops/invoicing";
import { emailVisitReminder } from "@/lib/ops/notify";
export const dynamic = "force-dynamic";
export const maxDuration = 60;

/**
 * Scheduled automations (vercel.json). Daily: extend the schedule 4 weeks out, flag missed visits,
 * remind clients of tomorrow's visits, flag overdue invoices. Monthly: draft last month's invoices.
 */
export async function GET(req: Request) {
  const secret = process.env.CRON_SECRET;
  const auth = req.headers.get("authorization") ?? "";
  if (!secret || auth !== `Bearer ${secret}`) return NextResponse.json({ error: "unauthorized" }, { status: 401 });
  const job = new URL(req.url).searchParams.get("job") ?? "daily";
  const db = getDB(); const today = todayISO(); const out: Record<string, number> = {};
  if (job === "daily") {
    out.generated = await generateAll(db, today, addDays(today, 28));
    out.missed = await flagMissed(db, today);
    out.overdue = await flagOverdue(db, today);
    const tomorrow = addDays(today, 1); let reminded = 0;
    for (const v of await db.table("visits").list({ where: { date: tomorrow, status: "scheduled" } })) {
      const [c, s] = [await db.table("clients").get(v.client_id), await db.table("sites").get(v.site_id)];
      if (c && s) { await emailVisitReminder(c, s, v).catch(() => undefined); reminded++; }
    }
    out.reminded = reminded;
  } else if (job === "monthly") {
    out.invoices = (await invoiceAllClients(db, monthStart(addDays(today, -1)))).length;
  }
  await logEvent(db, { type: `cron.${job}`, entity_type: "system", entity_id: "", summary: `Automatisation ${job} · ${JSON.stringify(out)}`, actor: "cron" });
  return NextResponse.json({ ok: true, job, ...out });
}
