"use server";
import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";
import { cookies } from "next/headers";
import { getDB } from "@/lib/db";
import type { Client, Contract, Invoice, Issue, Lead, Quote, Site, Staff, Visit } from "@/lib/db/types";
import { requireSession } from "@/lib/ops/session";
import { COOKIE, can, hashPin } from "@/lib/ops/auth";
import { addDays, getSettings, logEvent, monthStart, nextNumber, nowISO, round2, todayISO, token } from "@/lib/ops/core";
import { defaultTasks, frequencyLabel, generateAll, generateVisits, toTasks, visitsPerMonth } from "@/lib/ops/scheduling";
import { invoiceAllClients, invoiceClientMonth, totals } from "@/lib/ops/invoicing";
import { convertLead } from "@/lib/ops/pipeline";
import { emailInvoice, emailIssueAck, emailQuote, emailVisitReport } from "@/lib/ops/notify";
import { seedDemo } from "@/lib/ops/demo";
import { getSlots, makeRef, SCHEDULE, addMinutes } from "@/lib/availability";

const db = () => getDB();
const str = (fd: FormData, k: string) => String(fd.get(k) ?? "").trim();
const opt = (fd: FormData, k: string) => str(fd, k) || null;
const num = (fd: FormData, k: string, d = 0) => { const v = Number(String(fd.get(k) ?? "").replace(",", ".")); return Number.isFinite(v) ? v : d; };
const lines = (fd: FormData, k: string) => str(fd, k).split("\n").map((s) => s.trim()).filter(Boolean);
const days = (fd: FormData) => [0, 1, 2, 3, 4, 5, 6].filter((d) => fd.get(`day_${d}`));
const refresh = (...paths: string[]) => { for (const p of ["/admin", ...paths]) revalidatePath(p); };
async function actor() { const s = await requireSession(); return s; }
async function manager() { const s = await requireSession(); if (!can.manage(s.role)) throw new Error("forbidden"); return s; }

/* ---------- session ---------- */
export async function logout() { const jar = await cookies(); jar.set(COOKIE, "", { path: "/", maxAge: 0 }); redirect("/admin/connexion"); }

/* ---------- leads ---------- */
export async function updateLead(id: string, patch: Partial<Lead>) {
  const s = await manager(); const d = db(); const before = await d.table("leads").get(id); if (!before) return;
  await d.table("leads").update(id, { ...patch, updated_at: nowISO() });
  if (patch.status && patch.status !== before.status) await logEvent(d, { type: "lead.stage", entity_type: "lead", entity_id: id, summary: `${before.name} · ${before.status} → ${patch.status}`, actor: s.name });
  refresh("/admin/pipeline", `/admin/pipeline/${id}`);
}
export async function updateLeadForm(fd: FormData) {
  const id = str(fd, "id");
  await updateLead(id, { status: str(fd, "status") as Lead["status"], company: opt(fd, "company"), phone: opt(fd, "phone"), assigned_to: opt(fd, "assigned_to"), next_action: opt(fd, "next_action"), next_action_at: opt(fd, "next_action_at"), value_monthly: num(fd, "value_monthly") || null, lost_reason: opt(fd, "lost_reason"), service: opt(fd, "service") });
}
export async function addNote(fd: FormData) {
  const s = await actor(); const entity_type = str(fd, "entity_type") as "lead"; const entity_id = str(fd, "entity_id"); const body = str(fd, "body"); if (!body) return;
  await db().table("notes").insert({ entity_type, entity_id, body, author: s.name });
  refresh(str(fd, "path") || "/admin");
}
export async function convertLeadForm(fd: FormData) {
  const s = await manager(); const d = db(); const lead = await d.table("leads").get(str(fd, "id")); if (!lead) return;
  const { client } = await convertLead(d, lead, s.name, { name: str(fd, "site_name") || "Siège", address: str(fd, "address"), service: str(fd, "service") || lead.service || "office", sqft: num(fd, "sqft") || null });
  refresh("/admin/pipeline", "/admin/clients");
  redirect(`/admin/clients/${client.id}`);
}
export async function scheduleWalkthroughForm(fd: FormData) {
  const s = await manager(); const d = db(); const lead = await d.table("leads").get(str(fd, "id")); if (!lead) return;
  const date = str(fd, "date"); const slot = str(fd, "slot"); const open = (await getSlots(d, date)).find((x) => x.start === slot && x.remaining > 0); if (!open) throw new Error("slot");
  const b = await d.createBooking({ ref: makeRef(), locale: lead.locale, kind: "walkthrough", service: lead.service ?? "office", date, slot_start: slot, slot_end: addMinutes(slot, SCHEDULE.walkthrough.durationH * 60), name: lead.name, email: lead.email, phone: lead.phone ?? "", address: str(fd, "address"), company: lead.company ?? null, notes: null, status: "confirmed", lead_id: lead.id, client_id: lead.client_id ?? null, assigned_to: s.sub });
  await d.table("leads").update(lead.id, { status: "walkthrough", next_action: `Visite ${date} ${slot}`, next_action_at: `${date}T${slot}:00`, updated_at: nowISO() });
  await logEvent(d, { type: "lead.walkthrough", entity_type: "lead", entity_id: lead.id, summary: `Visite ${b.ref} planifiée le ${date} à ${slot}`, actor: s.name });
  refresh("/admin/pipeline", `/admin/pipeline/${lead.id}`, "/admin/visites");
}
export async function updateBooking(id: string, patch: Partial<import("@/lib/db/types").Booking>) {
  const s = await manager(); const d = db(); const b = await d.table("bookings").update(id, patch); if (!b) return;
  if (patch.status) { await logEvent(d, { type: "booking.status", entity_type: "booking", entity_id: id, summary: `Visite ${b.ref} · ${patch.status}`, actor: s.name }); if (patch.status === "completed" && b.lead_id) await d.table("leads").update(b.lead_id, { next_action: "Envoyer la soumission (24 h)", next_action_at: addDays(todayISO(), 1) }); }
  refresh("/admin/visites", "/admin/pipeline");
}

/* ---------- clients & sites ---------- */
export async function saveClientForm(fd: FormData) {
  const s = await manager(); const d = db(); const id = str(fd, "id");
  const data: Partial<Client> = { name: str(fd, "name"), contact_name: str(fd, "contact_name"), email: str(fd, "email"), phone: opt(fd, "phone"), billing_address: opt(fd, "billing_address"), billing_email: opt(fd, "billing_email"), notes: opt(fd, "notes"), status: (str(fd, "status") || "prospect") as Client["status"], payment_terms_days: num(fd, "payment_terms_days") || null, language: (str(fd, "language") || "fr") as "fr" | "en" };
  if (id) { await d.table("clients").update(id, data); refresh("/admin/clients", `/admin/clients/${id}`); return; }
  const c = await d.table("clients").insert({ ...(data as Omit<Client, "id" | "created_at">), portal_token: token(), source: "manual" });
  if (str(fd, "site_address")) await d.table("sites").insert({ client_id: c.id, name: str(fd, "site_name") || "Siège", address: str(fd, "site_address"), service: str(fd, "site_service") || "office", sqft: num(fd, "site_sqft") || null, active: true });
  await logEvent(d, { type: "client.created", entity_type: "client", entity_id: c.id, summary: `${c.name} créé`, actor: s.name });
  refresh("/admin/clients"); redirect(`/admin/clients/${c.id}`);
}
export async function saveSiteForm(fd: FormData) {
  await manager(); const d = db(); const id = str(fd, "id"); const client_id = str(fd, "client_id");
  const data: Partial<Site> = { client_id, name: str(fd, "name"), address: str(fd, "address"), service: str(fd, "service"), sqft: num(fd, "sqft") || null, access_notes: opt(fd, "access_notes"), contact_name: opt(fd, "contact_name"), contact_phone: opt(fd, "contact_phone"), floors: num(fd, "floors") || null, active: fd.get("active") !== "0" };
  if (id) await d.table("sites").update(id, data); else await d.table("sites").insert({ ...(data as Omit<Site, "id" | "created_at">), active: true });
  refresh(`/admin/clients/${client_id}`);
}
export async function regeneratePortalToken(id: string) { await manager(); await db().table("clients").update(id, { portal_token: token() }); refresh(`/admin/clients/${id}`); }

/* ---------- staff ---------- */
export async function saveStaffForm(fd: FormData) {
  const s = await manager(); if (str(fd, "role") === "owner" && s.role !== "owner") throw new Error("forbidden");
  const d = db(); const id = str(fd, "id"); const pin = str(fd, "pin");
  const data: Partial<Staff> = { name: str(fd, "name"), phone: opt(fd, "phone"), email: opt(fd, "email"), role: (str(fd, "role") || "cleaner") as Staff["role"], color: str(fd, "color") || "#0f1424", notes: opt(fd, "notes"), active: fd.get("active") !== "0" };
  if (pin) { if (!/^\d{4,8}$/.test(pin)) throw new Error("pin"); data.pin_hash = await hashPin(pin); }
  if (id) await d.table("staff").update(id, data); else await d.table("staff").insert({ ...(data as Omit<Staff, "id" | "created_at">), active: true });
  refresh("/admin/equipe");
}
export async function toggleStaff(id: string, active: boolean) { await manager(); await db().table("staff").update(id, { active }); refresh("/admin/equipe"); }

/* ---------- quotes ---------- */
export async function saveQuoteForm(fd: FormData) {
  const s = await manager(); const d = db(); const id = str(fd, "id"); const set = await getSettings(d);
  const dayList = days(fd); const per_visit = round2(num(fd, "per_visit")); const vpm = num(fd, "visits_per_month") || visitsPerMonth(dayList);
  const data: Partial<Quote> = { client_id: str(fd, "client_id"), site_id: str(fd, "site_id"), lead_id: opt(fd, "lead_id"), service: str(fd, "service"), frequency_label: str(fd, "frequency_label") || frequencyLabel(dayList), days: dayList, start_time: str(fd, "start_time") || set.default_start_time, duration_h: num(fd, "duration_h", 2), visits_per_month: vpm, per_visit, monthly: round2(num(fd, "monthly") || per_visit * vpm), billing: (str(fd, "billing") || "monthly") as Quote["billing"], tasks: lines(fd, "tasks"), notes: opt(fd, "notes"), internal_notes: opt(fd, "internal_notes"), valid_until: str(fd, "valid_until") || addDays(todayISO(), set.quote_validity_days) };
  if (id) { await d.table("quotes").update(id, data); refresh("/admin/soumissions", `/admin/soumissions/${id}`); return; }
  const q = await d.table("quotes").insert({ ...(data as Omit<Quote, "id" | "created_at" | "number" | "status">), number: await nextNumber(d, "quote"), status: "draft" });
  if (q.lead_id) await d.table("leads").update(q.lead_id, { status: "quoted", value_monthly: q.monthly, next_action: "Relancer la soumission", next_action_at: addDays(todayISO(), 3) });
  await logEvent(d, { type: "quote.created", entity_type: "quote", entity_id: q.id, summary: `Soumission ${q.number} créée`, actor: s.name });
  refresh("/admin/soumissions", "/admin/pipeline"); redirect(`/admin/soumissions/${q.id}`);
}
export async function sendQuote(id: string) {
  const s = await manager(); const d = db(); const q = await d.table("quotes").get(id); if (!q) return;
  const [c, site] = [await d.table("clients").get(q.client_id), await d.table("sites").get(q.site_id)];
  await d.table("quotes").update(id, { status: "sent", sent_at: nowISO() });
  if (c && site) await emailQuote(c, q, site).catch((e) => console.error(e));
  if (q.lead_id) await d.table("leads").update(q.lead_id, { status: "quoted", next_action: "Relancer la soumission", next_action_at: addDays(todayISO(), 3) });
  await logEvent(d, { type: "quote.sent", entity_type: "quote", entity_id: id, summary: `Soumission ${q.number} envoyée`, actor: s.name });
  refresh("/admin/soumissions", `/admin/soumissions/${id}`, "/admin/pipeline");
}
export async function declineQuote(id: string, reason: string) {
  const s = await manager(); const d = db(); const q = await d.table("quotes").update(id, { status: "declined", declined_reason: reason || null }); if (!q) return;
  if (q.lead_id) await d.table("leads").update(q.lead_id, { status: "lost", lost_reason: reason || "Soumission refusée" });
  await logEvent(d, { type: "quote.declined", entity_type: "quote", entity_id: id, summary: `Soumission ${q.number} refusée`, actor: s.name });
  refresh("/admin/soumissions", `/admin/soumissions/${id}`, "/admin/pipeline");
}
/** Accepting a quote creates the agreement, activates the client, wins the lead and schedules the first 8 weeks. */
export async function acceptQuote(id: string, start_date?: string, by = "office") {
  const d = db(); const q = await d.table("quotes").get(id); if (!q || q.status === "accepted") return q?.contract_id ?? null;
  const start = start_date || addDays(todayISO(), 1);
  const c = await d.table("contracts").insert({ client_id: q.client_id, site_id: q.site_id, quote_id: q.id, service: q.service, days: q.days, start_time: q.start_time, duration_h: q.duration_h, staff_ids: [], per_visit: q.per_visit, monthly: q.monthly, billing: q.billing, tasks: q.tasks, start_date: start, status: "active", frequency_label: q.frequency_label, notes: q.notes ?? null });
  await d.table("quotes").update(id, { status: "accepted", accepted_at: nowISO(), contract_id: c.id });
  await d.table("clients").update(q.client_id, { status: "active" });
  if (q.lead_id) await d.table("leads").update(q.lead_id, { status: "won", client_id: q.client_id, value_monthly: q.monthly, next_action: null, next_action_at: null });
  await generateVisits(d, c, start, addDays(start, 56));
  await logEvent(d, { type: "quote.accepted", entity_type: "contract", entity_id: c.id, summary: `Soumission ${q.number} acceptée · entente créée`, actor: by });
  refresh("/admin/soumissions", `/admin/soumissions/${id}`, "/admin/contrats", "/admin/horaire", "/admin/pipeline", `/admin/clients/${q.client_id}`);
  return c.id;
}
export async function acceptQuoteForm(fd: FormData) { const s = await manager(); const cid = await acceptQuote(str(fd, "id"), str(fd, "start_date") || undefined, s.name); if (cid) redirect(`/admin/contrats/${cid}`); }

/* ---------- contracts ---------- */
export async function saveContractForm(fd: FormData) {
  const s = await manager(); const d = db(); const id = str(fd, "id"); const dayList = days(fd); const set = await getSettings(d);
  const data: Partial<Contract> = { client_id: str(fd, "client_id"), site_id: str(fd, "site_id"), service: str(fd, "service"), days: dayList, start_time: str(fd, "start_time") || set.default_start_time, duration_h: num(fd, "duration_h", 2), staff_ids: fd.getAll("staff_ids").map(String).filter(Boolean), per_visit: round2(num(fd, "per_visit")), monthly: round2(num(fd, "monthly")), billing: (str(fd, "billing") || "monthly") as Contract["billing"], tasks: lines(fd, "tasks"), start_date: str(fd, "start_date") || todayISO(), end_date: opt(fd, "end_date"), notes: opt(fd, "notes"), frequency_label: str(fd, "frequency_label") || frequencyLabel(dayList), status: (str(fd, "status") || "active") as Contract["status"] };
  if (id) {
    await d.table("contracts").update(id, data);
    // Future scheduled visits follow the new timing and team.
    const future = await d.table("visits").list({ where: { contract_id: id, status: "scheduled" } as Partial<Visit>, range: { col: "date", from: todayISO() } });
    for (const v of future) await d.table("visits").update(v.id, { start: data.start_time!, end: addMinutes(data.start_time!, Math.round(data.duration_h! * 60)), staff_ids: data.staff_ids!, tasks: v.tasks.some((t) => t.done) ? v.tasks : toTasks(data.tasks!) });
    refresh("/admin/contrats", `/admin/contrats/${id}`, "/admin/horaire"); return;
  }
  const c = await d.table("contracts").insert({ ...(data as Omit<Contract, "id" | "created_at">), tasks: data.tasks!.length ? data.tasks! : defaultTasks(data.service!) });
  await d.table("clients").update(c.client_id, { status: "active" });
  await generateVisits(d, c, c.start_date, addDays(c.start_date, 56));
  await logEvent(d, { type: "contract.created", entity_type: "contract", entity_id: c.id, summary: `Entente créée (${c.frequency_label})`, actor: s.name });
  refresh("/admin/contrats", "/admin/horaire"); redirect(`/admin/contrats/${c.id}`);
}
export async function setContractStatus(id: string, status: Contract["status"]) {
  const s = await manager(); const d = db(); await d.table("contracts").update(id, { status, end_date: status === "ended" ? todayISO() : undefined });
  if (status !== "active") { const future = await d.table("visits").list({ where: { contract_id: id, status: "scheduled" } as Partial<Visit>, range: { col: "date", from: addDays(todayISO(), 1) } }); for (const v of future) await d.table("visits").update(v.id, { status: "cancelled" }); }
  await logEvent(d, { type: "contract.status", entity_type: "contract", entity_id: id, summary: `Entente · ${status}`, actor: s.name });
  refresh("/admin/contrats", `/admin/contrats/${id}`, "/admin/horaire");
}
export async function generateContractVisits(id: string, weeks = 8) { await manager(); const d = db(); const c = await d.table("contracts").get(id); if (!c) return 0; const n = (await generateVisits(d, c, todayISO(), addDays(todayISO(), weeks * 7))).length; refresh(`/admin/contrats/${id}`, "/admin/horaire"); return n; }
export async function generateAllVisits() { await manager(); const n = await generateAll(db(), todayISO(), addDays(todayISO(), 28)); refresh("/admin/horaire", "/admin/contrats"); return n; }

/* ---------- visits ---------- */
export async function createVisitForm(fd: FormData) {
  const s = await manager(); const d = db(); const site = await d.table("sites").get(str(fd, "site_id")); if (!site) return;
  const start = str(fd, "start") || "18:00"; const dur = num(fd, "duration_h", 2);
  const v = await d.table("visits").insert({ contract_id: null, client_id: site.client_id, site_id: site.id, date: str(fd, "date"), start, end: addMinutes(start, Math.round(dur * 60)), staff_ids: fd.getAll("staff_ids").map(String).filter(Boolean), status: "scheduled", tasks: toTasks(lines(fd, "tasks").length ? lines(fd, "tasks") : defaultTasks(site.service)), photos: [], notes: opt(fd, "notes"), one_off: true, label: str(fd, "label") || "Passage ponctuel" });
  await logEvent(d, { type: "visit.created", entity_type: "visit", entity_id: v.id, summary: `Passage ponctuel ajouté le ${v.date}`, actor: s.name });
  refresh("/admin/horaire"); redirect(`/admin/passages/${v.id}`);
}
export async function setVisitStatus(id: string, status: Visit["status"]) {
  const s = await actor(); const d = db(); const patch: Partial<Visit> = { status };
  if (status === "in_progress") patch.started_at = nowISO(); if (status === "done") patch.completed_at = nowISO();
  await d.table("visits").update(id, patch);
  await logEvent(d, { type: "visit.status", entity_type: "visit", entity_id: id, summary: `Passage · ${status}`, actor: s.name });
  refresh("/admin/horaire", `/admin/passages/${id}`, "/admin/mes-passages");
}
export async function toggleTask(id: string, index: number) {
  await actor(); const d = db(); const v = await d.table("visits").get(id); if (!v) return;
  const tasks = v.tasks.map((t, i) => (i === index ? { ...t, done: !t.done } : t));
  await d.table("visits").update(id, { tasks, status: v.status === "scheduled" ? "in_progress" : v.status, started_at: v.started_at ?? nowISO() });
  refresh(`/admin/passages/${id}`);
}
export async function addPhoto(id: string, url: string, caption?: string) {
  await actor(); const d = db(); const v = await d.table("visits").get(id); if (!v) return;
  await d.table("visits").update(id, { photos: [...v.photos, { url, caption: caption ?? null, at: nowISO() }] });
  refresh(`/admin/passages/${id}`);
}
export async function removePhoto(id: string, url: string) { await actor(); const d = db(); const v = await d.table("visits").get(id); if (!v) return; await d.table("visits").update(id, { photos: v.photos.filter((p) => p.url !== url) }); refresh(`/admin/passages/${id}`); }
export async function saveVisitNotesForm(fd: FormData) { await actor(); const id = str(fd, "id"); const patch: Partial<Visit> = { notes: opt(fd, "notes") }; if (fd.has("staff_ids") || fd.get("reassign")) patch.staff_ids = fd.getAll("staff_ids").map(String).filter(Boolean); await db().table("visits").update(id, patch); refresh(`/admin/passages/${id}`, "/admin/horaire"); }
export async function completeAndReport(id: string) {
  const s = await actor(); const d = db(); const v = await d.table("visits").get(id); if (!v) return;
  const [c, site, set] = [await d.table("clients").get(v.client_id), await d.table("sites").get(v.site_id), await getSettings(d)];
  const done = await d.table("visits").update(id, { status: "done", completed_at: v.completed_at ?? nowISO(), report_sent_at: nowISO() });
  if (c && site && done) await emailVisitReport(c, site, done, set.report_footer).catch((e) => console.error(e));
  await logEvent(d, { type: "visit.report", entity_type: "visit", entity_id: id, summary: `Rapport photo envoyé à ${c?.name ?? "client"}`, actor: s.name });
  refresh("/admin/horaire", `/admin/passages/${id}`, "/admin/mes-passages");
}

/* ---------- invoices ---------- */
export async function generateInvoicesForm(fd: FormData) { await manager(); const month = str(fd, "month") || monthStart(addDays(todayISO(), -30)); await invoiceAllClients(db(), `${month}-01`.slice(0, 10)); refresh("/admin/factures"); }
export async function generateClientInvoice(client_id: string, month: string) { await manager(); const d = db(); const c = await d.table("clients").get(client_id); if (!c) return null; const i = await invoiceClientMonth(d, c, month); refresh("/admin/factures", `/admin/clients/${client_id}`); return i?.id ?? null; }
export async function setInvoiceStatus(id: string, status: Invoice["status"]) {
  const s = await manager(); const d = db(); const patch: Partial<Invoice> = { status };
  if (status === "sent") patch.issued_at = nowISO(); if (status === "paid") patch.paid_at = nowISO();
  const i = await d.table("invoices").update(id, patch); if (!i) return;
  if (status === "sent") { const c = await d.table("clients").get(i.client_id); if (c) await emailInvoice(c, i).catch((e) => console.error(e)); }
  await logEvent(d, { type: "invoice.status", entity_type: "invoice", entity_id: id, summary: `Facture ${i.number} · ${status}`, actor: s.name });
  refresh("/admin/factures", `/admin/factures/${id}`);
}
export async function saveInvoiceLinesForm(fd: FormData) {
  await manager(); const d = db(); const id = str(fd, "id"); const set = await getSettings(d);
  const labels = fd.getAll("line_label").map(String), qtys = fd.getAll("line_qty").map(Number), units = fd.getAll("line_unit").map(Number);
  const ls = labels.map((label, i) => ({ label, qty: qtys[i] || 1, unit: round2(units[i] || 0), amount: round2((qtys[i] || 1) * (units[i] || 0)) })).filter((l) => l.label);
  const credit = round2(num(fd, "credit")); const t = totals(ls, set, credit);
  await d.table("invoices").update(id, { lines: ls, credit: credit || null, ...t, notes: opt(fd, "notes"), due_date: str(fd, "due_date") });
  refresh(`/admin/factures/${id}`, "/admin/factures");
}

/* ---------- issues ---------- */
export async function createIssueForm(fd: FormData) {
  const s = await actor(); const d = db(); const client_id = str(fd, "client_id"); const c = await d.table("clients").get(client_id); if (!c) return;
  const now = new Date(); const issue = await d.table("issues").insert({ client_id, site_id: opt(fd, "site_id"), visit_id: opt(fd, "visit_id"), title: str(fd, "title"), description: opt(fd, "description"), status: "open", reported_at: now.toISOString(), due_at: new Date(now.getTime() + 24 * 3600e3).toISOString(), reported_by: (str(fd, "reported_by") || "office") as Issue["reported_by"] });
  if (fd.get("notify")) await emailIssueAck(c, issue).catch((e) => console.error(e));
  await logEvent(d, { type: "issue.opened", entity_type: "issue", entity_id: issue.id, summary: `Problème ouvert · ${issue.title}`, actor: s.name });
  refresh("/admin/problemes", `/admin/clients/${client_id}`);
}
export async function setIssueStatus(id: string, status: Issue["status"], resolution?: string) {
  const s = await actor(); const d = db(); const resolved = status === "fixed" || status === "credited" || status === "dismissed";
  const i = await d.table("issues").update(id, { status, resolved_at: resolved ? nowISO() : null, resolution: resolution ?? undefined }); if (!i) return;
  await logEvent(d, { type: "issue.status", entity_type: "issue", entity_id: id, summary: `Problème · ${status}`, actor: s.name });
  refresh("/admin/problemes", `/admin/clients/${i.client_id}`);
}
export async function resolveIssueForm(fd: FormData) { await setIssueStatus(str(fd, "id"), str(fd, "status") as Issue["status"], str(fd, "resolution")); }

/* ---------- settings & tools ---------- */
export async function saveSettingsForm(fd: FormData) {
  const s = await requireSession(["owner"]); void s; const d = db();
  await getSettings(d);
  await d.table("settings").update("default", { company_name: str(fd, "company_name"), company_address: str(fd, "company_address"), company_phone: str(fd, "company_phone"), company_email: str(fd, "company_email"), neq: opt(fd, "neq"), gst_number: opt(fd, "gst_number"), qst_number: opt(fd, "qst_number"), gst_rate: num(fd, "gst_rate", 5), qst_rate: num(fd, "qst_rate", 9.975), payment_terms_days: num(fd, "payment_terms_days", 30), quote_validity_days: num(fd, "quote_validity_days", 30), reminder_hours_before: num(fd, "reminder_hours_before", 24), quote_prefix: str(fd, "quote_prefix") || "SOU", invoice_prefix: str(fd, "invoice_prefix") || "FAC", default_start_time: str(fd, "default_start_time") || "18:00", report_footer: opt(fd, "report_footer") });
  refresh("/admin/parametres");
}
export async function loadDemo() { const s = await requireSession(["owner"]); await seedDemo(db(), s.name); refresh("/admin"); redirect("/admin"); }
