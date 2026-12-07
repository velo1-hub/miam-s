import type { Booking, Client, DB, Lead, Site } from "@/lib/db/types";
import { logEvent, nowISO, token } from "./core";

/** A walkthrough booked on the site becomes (or advances) a pipeline lead. */
export async function linkLeadForBooking(db: DB, b: Booking): Promise<Lead> {
  const leads = db.table("leads");
  const open = (await leads.list({ limit: 500 })).find((l) => l.email.toLowerCase() === b.email.toLowerCase() && l.status !== "won" && l.status !== "lost");
  const lead = open
    ? (await leads.update(open.id, { status: "walkthrough", company: open.company ?? b.company ?? null, phone: open.phone ?? b.phone, next_action: `Visite d'évaluation ${b.date} ${b.slot_start}`, next_action_at: `${b.date}T${b.slot_start}:00` }))!
    : await db.createLead({ locale: b.locale, type: "booking", name: b.name, email: b.email, phone: b.phone, message: `Visite d'évaluation réservée en ligne · ${b.address}`, service: b.service, segment: "commercial", source: "booking", company: b.company ?? null, meta: { address: b.address, booking_ref: b.ref } }).then((l) => leads.update(l.id, { status: "walkthrough", next_action: `Visite d'évaluation ${b.date} ${b.slot_start}`, next_action_at: `${b.date}T${b.slot_start}:00` }).then((u) => u!));
  await db.table("bookings").update(b.id, { lead_id: lead.id });
  await logEvent(db, { type: "lead.walkthrough", entity_type: "lead", entity_id: lead.id, summary: `Visite ${b.ref} planifiée le ${b.date} à ${b.slot_start}`, actor: "site" });
  return lead;
}

/** Turn a lead into a client with its first site; the lead is marked won when a quote is accepted later. */
export async function convertLead(db: DB, lead: Lead, actor: string, site: { name: string; address: string; service: string; sqft?: number | null }): Promise<{ client: Client; site: Site }> {
  const meta = (lead.meta ?? {}) as Record<string, unknown>;
  const client = await db.table("clients").insert({ name: lead.company || (meta.company as string) || lead.name, contact_name: lead.name, email: lead.email, phone: lead.phone ?? null, billing_address: site.address, billing_email: lead.email, status: "prospect", portal_token: token(), lead_id: lead.id, source: lead.source ?? lead.type, language: lead.locale, notes: lead.message ?? null, payment_terms_days: null });
  const s = await db.table("sites").insert({ client_id: client.id, name: site.name, address: site.address, service: site.service, sqft: site.sqft ?? null, active: true });
  await db.table("leads").update(lead.id, { client_id: client.id, status: lead.status === "new" || lead.status === "contacted" ? "walkthrough" : lead.status });
  const bookings = await db.table("bookings").list({ where: { lead_id: lead.id } as Partial<Booking> });
  for (const b of bookings) await db.table("bookings").update(b.id, { client_id: client.id });
  await logEvent(db, { type: "client.created", entity_type: "client", entity_id: client.id, summary: `${client.name} créé à partir de la demande de ${lead.name}`, actor });
  return { client, site: s };
}
export const STAGES: { id: Lead["status"]; label: string; hint: string }[] = [
  { id: "new", label: "Nouveau", hint: "À rappeler sous 1 h ouvrable" },
  { id: "contacted", label: "Contacté", hint: "Visite à fixer" },
  { id: "walkthrough", label: "Visite planifiée", hint: "Soumission sous 24 h après la visite" },
  { id: "quoted", label: "Soumission envoyée", hint: "Relance à J+3" },
  { id: "won", label: "Gagné", hint: "Entente signée" },
  { id: "lost", label: "Perdu", hint: "Raison consignée" },
];
export const touch = () => ({ updated_at: nowISO() });
