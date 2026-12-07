import { test } from "node:test";
import assert from "node:assert/strict";
import { memoryDB } from "../src/lib/db/memory";
import { occurrences, generateVisits, visitsPerMonth, flagMissed } from "../src/lib/ops/scheduling";
import { buildLines, totals, invoiceClientMonth } from "../src/lib/ops/invoicing";
import { signSession, verifySession, hashPin, checkPin } from "../src/lib/ops/auth";
import { nextNumber, addDays, todayISO, token } from "../src/lib/ops/core";
import { linkLeadForBooking, convertLead } from "../src/lib/ops/pipeline";
import { seedDemo } from "../src/lib/ops/demo";
import type { Contract } from "../src/lib/db/types";

const base: Omit<Contract, "id" | "created_at"> = { client_id: "c", site_id: "s", service: "office", days: [1, 3, 5], start_time: "18:00", duration_h: 2, staff_ids: [], per_visit: 120, monthly: 1560, billing: "monthly", tasks: ["A", "B"], start_date: "2026-01-05", status: "active", frequency_label: "3 passages / semaine" };

test("occurrences follow the weekdays, the start date and the end date", () => {
  // 2026-01-05 is a Monday
  assert.deepEqual(occurrences(base, "2026-01-01", "2026-01-11"), ["2026-01-05", "2026-01-07", "2026-01-09"]);
  assert.deepEqual(occurrences({ ...base, end_date: "2026-01-07" }, "2026-01-01", "2026-01-31"), ["2026-01-05", "2026-01-07"]);
  assert.deepEqual(occurrences({ ...base, status: "paused" }, "2026-01-01", "2026-01-31"), []);
  assert.equal(visitsPerMonth([1, 2, 3, 4, 5]), 21.7);
});

test("visit generation is idempotent and copies the task list", async () => {
  const db = memoryDB(); const c = await db.table("contracts").insert(base);
  const a = await generateVisits(db, c, "2026-01-05", "2026-01-18"); const b = await generateVisits(db, c, "2026-01-05", "2026-01-25");
  assert.equal(a.length, 6); assert.equal(b.length, 3);
  assert.equal((await db.table("visits").list()).length, 9);
  assert.deepEqual(a[0].tasks, [{ label: "A", done: false }, { label: "B", done: false }]); assert.equal(a[0].end, "20:00");
  assert.equal(await flagMissed(db, "2026-01-20"), 7, "every scheduled visit before today is flagged");
});

test("monthly invoice: flat agreements billed in full, per-visit agreements by visits done, Québec taxes applied", async () => {
  const db = memoryDB();
  const client = await db.table("clients").insert({ name: "Acme", contact_name: "A", email: "a@x.io", status: "active", portal_token: token(), language: "fr" });
  const s1 = await db.table("sites").insert({ client_id: client.id, name: "HQ", address: "1 rue A", service: "office", active: true });
  const s2 = await db.table("sites").insert({ client_id: client.id, name: "Loft", address: "2 rue B", service: "airbnb", active: true });
  const flat = await db.table("contracts").insert({ ...base, client_id: client.id, site_id: s1.id, start_date: "2026-02-02" });
  const perVisit = await db.table("contracts").insert({ ...base, client_id: client.id, site_id: s2.id, billing: "per_visit", per_visit: 95, monthly: 0, days: [2], start_date: "2026-02-03" });
  await generateVisits(db, flat, "2026-02-01", "2026-02-28"); await generateVisits(db, perVisit, "2026-02-01", "2026-02-28");
  const pv = await db.table("visits").list({ where: { contract_id: perVisit.id } as never });
  for (const v of pv.slice(0, 3)) await db.table("visits").update(v.id, { status: "done" });
  const lines = buildLines([flat, perVisit], await db.table("visits").list(), { [s1.id]: "HQ", [s2.id]: "Loft" });
  assert.equal(lines.length, 2); assert.equal(lines[0].amount, 1560); assert.equal(lines[1].qty, 3); assert.equal(lines[1].amount, 285);
  const t = totals(lines, { gst_rate: 5, qst_rate: 9.975 });
  assert.equal(t.subtotal, 1845); assert.equal(t.gst, 92.25); assert.equal(t.qst, 184.04); assert.equal(t.total, 2121.29);
  const inv = await invoiceClientMonth(db, client, "2026-02-15"); assert.ok(inv); assert.match(inv!.number, /^FAC-\d{4}-0001$/); assert.equal(inv!.total, 2121.29);
  assert.equal(await invoiceClientMonth(db, client, "2026-02-15"), null, "no duplicate for the same month");
});

test("document numbers increment per kind", async () => {
  const db = memoryDB();
  assert.match(await nextNumber(db, "quote"), /SOU-\d{4}-0001/); assert.match(await nextNumber(db, "quote"), /SOU-\d{4}-0002/); assert.match(await nextNumber(db, "invoice"), /FAC-\d{4}-0001/);
});

test("sessions are signed, expire and reject tampering; PINs hash with a salt", async () => {
  const tok = await signSession({ sub: "owner", name: "Direction", role: "owner" }, "secret-123");
  const s = await verifySession(tok, "secret-123"); assert.equal(s?.role, "owner");
  assert.equal(await verifySession(tok, "other-secret"), null);
  assert.equal(await verifySession(tok.replace(/.$/, (c) => (c === "a" ? "b" : "a")), "secret-123"), null);
  assert.equal(await verifySession(await signSession({ sub: "x", name: "x", role: "cleaner" }, "secret-123", -10), "secret-123"), null);
  const h = await hashPin("1234"); assert.ok(await checkPin("1234", h)); assert.ok(!(await checkPin("1235", h))); assert.notEqual(h, await hashPin("1234"));
});

test("a booked walkthrough creates or advances a pipeline lead and conversion builds the client", async () => {
  const db = memoryDB(); const today = todayISO();
  const b = await db.createBooking({ ref: "GNM-TEST01", locale: "fr", kind: "walkthrough", service: "office", date: addDays(today, 2), slot_start: "11:00", slot_end: "11:30", name: "Paul", email: "paul@acme.io", phone: "5145550000", address: "1 rue A", company: "Acme", status: "confirmed" });
  const lead = await linkLeadForBooking(db, b);
  assert.equal(lead.status, "walkthrough"); assert.equal(lead.company, "Acme"); assert.equal((await db.table("bookings").get(b.id))?.lead_id, lead.id);
  const again = await linkLeadForBooking(db, { ...b, id: "other" }); assert.equal(again.id, lead.id, "same email reuses the open lead");
  const { client, site } = await convertLead(db, lead, "test", { name: "Siège", address: "1 rue A", service: "office", sqft: 2000 });
  assert.equal(client.name, "Acme"); assert.equal(site.client_id, client.id); assert.equal((await db.table("leads").get(lead.id))?.client_id, client.id);
});

test("the demo seed builds a coherent, non-empty system once", async () => {
  const db = memoryDB(); assert.equal(await seedDemo(db, "test"), true); assert.equal(await seedDemo(db, "test"), false);
  const [clients, contracts, visits, invoices, staff] = await Promise.all([db.table("clients").list(), db.table("contracts").list(), db.table("visits").list(), db.table("invoices").list(), db.table("staff").list()]);
  assert.ok(clients.length >= 5 && contracts.length >= 5 && visits.length > 50 && invoices.length >= 3 && staff.length === 4);
  for (const v of visits) assert.ok(clients.some((c) => c.id === v.client_id));
});
