import type { DB } from "@/lib/db/types";
import { addDays, getSettings, logEvent, monthStart, nextNumber, todayISO, token } from "./core";
import { defaultTasks, generateVisits, toTasks, visitsPerMonth } from "./scheduling";
import { invoiceClientMonth } from "./invoicing";
import { hashPin } from "./auth";

/** Realistic sample data so the owner can explore every screen before the first real client. Only runs on an empty system. */
export async function seedDemo(db: DB, actor: string) {
  if ((await db.table("clients").list({ limit: 1 })).length) return false;
  const today = todayISO();
  await getSettings(db);
  const staff = await Promise.all([
    db.table("staff").insert({ name: "Nadia Benali", role: "manager", phone: "514 555-0101", email: "nadia@example.com", pin_hash: await hashPin("1234"), active: true, color: "#0f766e" }),
    db.table("staff").insert({ name: "Marc-André Roy", role: "cleaner", phone: "514 555-0102", pin_hash: await hashPin("2345"), active: true, color: "#b45309" }),
    db.table("staff").insert({ name: "Sofia Pereira", role: "cleaner", phone: "514 555-0103", pin_hash: await hashPin("3456"), active: true, color: "#1d4ed8" }),
    db.table("staff").insert({ name: "Kwame Mensah", role: "cleaner", phone: "514 555-0104", pin_hash: await hashPin("4567"), active: true, color: "#7c3aed" }),
  ]);
  const mk = async (c: { name: string; contact: string; email: string; phone: string; status: "active" | "prospect"; sites: { name: string; address: string; service: string; sqft: number; days: number[]; start: string; dur: number; per: number; billing: "monthly" | "per_visit"; team: number[] }[] }) => {
    const client = await db.table("clients").insert({ name: c.name, contact_name: c.contact, email: c.email, phone: c.phone, billing_address: c.sites[0].address, billing_email: c.email, status: c.status, portal_token: token(), source: "demo", language: "fr", payment_terms_days: null });
    for (const s of c.sites) {
      const site = await db.table("sites").insert({ client_id: client.id, name: s.name, address: s.address, service: s.service, sqft: s.sqft, access_notes: "Code d'alarme dans la fiche · clés au bureau", active: true });
      if (c.status === "active") {
        const vpm = visitsPerMonth(s.days); const monthly = Math.round(s.per * vpm);
        const quote = await db.table("quotes").insert({ number: await nextNumber(db, "quote"), client_id: client.id, site_id: site.id, service: s.service, frequency_label: `${s.days.length} passages / semaine`, days: s.days, start_time: s.start, duration_h: s.dur, visits_per_month: vpm, per_visit: s.per, monthly, billing: s.billing, tasks: defaultTasks(s.service), status: "accepted", valid_until: addDays(today, 30), sent_at: addDays(today, -40), accepted_at: addDays(today, -35), notes: "Produits, équipement et consommables inclus." });
        const contract = await db.table("contracts").insert({ client_id: client.id, site_id: site.id, quote_id: quote.id, service: s.service, days: s.days, start_time: s.start, duration_h: s.dur, staff_ids: s.team.map((i) => staff[i].id), per_visit: s.per, monthly, billing: s.billing, tasks: defaultTasks(s.service), start_date: addDays(today, -35), status: "active", frequency_label: `${s.days.length} passages / semaine` });
        await db.table("quotes").update(quote.id, { contract_id: contract.id });
        const visits = await generateVisits(db, contract, addDays(today, -35), addDays(today, 21));
        for (const v of visits) if (v.date < today) await db.table("visits").update(v.id, { status: Math.random() < 0.94 ? "done" : "missed", tasks: v.tasks.map((t) => ({ ...t, done: true })), completed_at: `${v.date}T23:10:00.000Z`, report_sent_at: `${v.date}T23:12:00.000Z`, rating: 5 });
      }
    }
    return client;
  };
  const c1 = await mk({ name: "Clinique Mont-Royal", contact: "Dr. Isabelle Gagnon", email: "admin@cliniquemontroyal.example", phone: "514 555-0201", status: "active", sites: [{ name: "Clinique · Avenue du Parc", address: "5200 avenue du Parc, Montréal, H2V 4G7", service: "office", sqft: 3200, days: [1, 2, 3, 4, 5], start: "19:00", dur: 2.5, per: 0, billing: "monthly", team: [1, 2] }] });
  const c2 = await mk({ name: "Gestion Immobilière Laurier", contact: "Patrick Lemay", email: "plemay@gilaurier.example", phone: "514 555-0202", status: "active", sites: [{ name: "Le 1200 Laurier", address: "1200 avenue Laurier Est, Montréal, H2J 1G8", service: "property", sqft: 1800, days: [1, 4], start: "07:00", dur: 3, per: 0, billing: "monthly", team: [3] }, { name: "Les Cours Rosemont", address: "3450 rue Masson, Montréal, H1X 1S2", service: "property", sqft: 2400, days: [2, 5], start: "07:00", dur: 3, per: 0, billing: "monthly", team: [3] }] });
  const c3 = await mk({ name: "Bistro Saint-Laurent", contact: "Chef Antoine Dubé", email: "antoine@bistrosl.example", phone: "514 555-0203", status: "active", sites: [{ name: "Bistro · boulevard Saint-Laurent", address: "4020 boulevard Saint-Laurent, Montréal, H2W 1Y8", service: "restaurant", sqft: 2100, days: [0, 1, 2, 3, 4, 5, 6], start: "23:30", dur: 2, per: 0, billing: "monthly", team: [1, 2] }] });
  const c4 = await mk({ name: "Séjours Plateau inc.", contact: "Camille Fortin", email: "camille@sejoursplateau.example", phone: "514 555-0204", status: "active", sites: [{ name: "Loft Rachel", address: "4365 rue Rachel Est, Montréal, H1X 1A1", service: "airbnb", sqft: 850, days: [1, 3, 5], start: "11:00", dur: 2, per: 0, billing: "per_visit", team: [2] }] });
  // Monetary amounts stay internal; the public site shows none.
  for (const [cid, per] of [[c1.id, 95], [c2.id, 140], [c3.id, 120], [c4.id, 110]] as const) { for (const k of await db.table("contracts").list({ where: { client_id: cid } })) { const monthly = Math.round(per * visitsPerMonth(k.days)); await db.table("contracts").update(k.id, { per_visit: per, monthly }); if (k.quote_id) await db.table("quotes").update(k.quote_id, { per_visit: per, monthly }); } }
  // Prospect with a sent quote
  const c5 = await mk({ name: "Studio Coworking Griffintown", contact: "Léa Tremblay", email: "lea@cowork-griff.example", phone: "514 555-0205", status: "prospect", sites: [{ name: "Espace Griffintown", address: "1000 rue Ottawa, Montréal, H3C 1S3", service: "office", sqft: 6500, days: [1, 2, 3, 4, 5], start: "20:00", dur: 3, per: 0, billing: "monthly", team: [] }] });
  const site5 = (await db.table("sites").list({ where: { client_id: c5.id } }))[0];
  const lead5 = await db.createLead({ locale: "fr", type: "quote", name: "Léa Tremblay", email: "lea@cowork-griff.example", phone: "514 555-0205", company: "Studio Coworking Griffintown", message: "6 500 pi², 5 soirs/semaine, cuisine partagée et 3 salles de réunion.", service: "office", segment: "commercial", source: "quote-request", meta: { sqft: 6500 } });
  await db.table("leads").update(lead5.id, { status: "quoted", client_id: c5.id, value_monthly: 3800, next_action: "Relancer la soumission", next_action_at: addDays(today, 2) });
  await db.table("quotes").insert({ number: await nextNumber(db, "quote"), client_id: c5.id, site_id: site5.id, lead_id: lead5.id, service: "office", frequency_label: "5 passages / semaine", days: [1, 2, 3, 4, 5], start_time: "20:00", duration_h: 3, visits_per_month: 21.7, per_visit: 175, monthly: 3800, billing: "monthly", tasks: defaultTasks("office"), status: "sent", valid_until: addDays(today, 28), sent_at: addDays(today, -2), notes: "Consommables (papier, savon) inclus. Lavage de vitres extérieures sur demande." });
  // Pipeline leads
  const l1 = await db.createLead({ locale: "fr", type: "assistant", name: "Marie-Josée Lavoie", email: "mj.lavoie@dentairelaval.example", phone: "450 555-0301", company: "Centre dentaire Laval", message: "Clinique dentaire 2 200 pi², 3 soirs/semaine.", service: "office", segment: "commercial", source: "assistant" });
  await db.table("leads").update(l1.id, { status: "walkthrough", next_action: `Visite ${addDays(today, 2)} 11:00`, next_action_at: `${addDays(today, 2)}T11:00:00` });
  await db.createBooking({ ref: "GNM-DEMO01", locale: "fr", kind: "walkthrough", service: "office", date: addDays(today, 2), slot_start: "11:00", slot_end: "11:30", name: "Marie-Josée Lavoie", email: "mj.lavoie@dentairelaval.example", phone: "450 555-0301", address: "1555 boulevard de l'Avenir, Laval, H7S 2N5", company: "Centre dentaire Laval", notes: null, status: "confirmed", lead_id: l1.id });
  const l2 = await db.createLead({ locale: "en", type: "quote", name: "David Chen", email: "dchen@northstarlogistics.example", phone: "514 555-0302", company: "Northstar Logistics", message: "12,000 sq ft warehouse office + lunchroom, 2 evenings a week.", service: "office", segment: "commercial", source: "quote-request" });
  await db.table("leads").update(l2.id, { status: "contacted", next_action: "Proposer deux créneaux de visite", next_action_at: addDays(today, 1) });
  await db.createLead({ locale: "fr", type: "contact", name: "Syndicat Le Castelnau", email: "conseil@castelnau.example", phone: "514 555-0303", company: "Syndicat de copropriété Le Castelnau", message: "Aires communes de 2 tours, 180 unités. Appel d'offres pour janvier.", service: "property", segment: "commercial", source: "contact" });
  await db.createLead({ locale: "fr", type: "booking", name: "Julie Bergeron", email: "julie@renobergeron.example", phone: "514 555-0304", company: "Rénovations Bergeron", message: "Livraison de 8 condos neufs, nettoyage après construction.", service: "postconstruction", segment: "commercial", source: "booking" });
  // Issues and invoices
  const siteC1 = (await db.table("sites").list({ where: { client_id: c1.id } }))[0];
  const lastVisit = (await db.table("visits").list({ where: { client_id: c1.id, status: "done" } as never, orderBy: "date", desc: true, limit: 1 }))[0];
  await db.table("issues").insert({ client_id: c1.id, site_id: siteC1.id, visit_id: lastVisit?.id ?? null, title: "Salle d'attente : plinthes non essuyées", description: "Signalé par la réceptionniste ce matin, côté fenêtres.", status: "open", reported_at: new Date(Date.now() - 5 * 3600e3).toISOString(), due_at: new Date(Date.now() + 19 * 3600e3).toISOString(), reported_by: "client" });
  await db.table("issues").insert({ client_id: c3.id, title: "Siphon de plancher cuisine", description: "Odeur persistante après le dégraissage hebdomadaire.", status: "fixed", reported_at: addDays(today, -6) + "T14:00:00.000Z", due_at: addDays(today, -5) + "T14:00:00.000Z", resolved_at: addDays(today, -6) + "T22:40:00.000Z", resolution: "Passe supplémentaire le soir même, produit enzymatique ajouté à la liste.", reported_by: "client" });
  const prev = monthStart(addDays(today, -30));
  for (const c of [c1, c2, c3, c4]) { const inv = await invoiceClientMonth(db, c, prev); if (inv) await db.table("invoices").update(inv.id, { status: c.id === c2.id ? "overdue" : c.id === c4.id ? "sent" : "paid", issued_at: addDays(today, -20) + "T09:00:00.000Z", paid_at: c.id === c1.id || c.id === c3.id ? addDays(today, -8) + "T09:00:00.000Z" : null, due_date: c.id === c2.id ? addDays(today, -3) : addDays(today, 12) }); }
  await db.table("notes").insert({ entity_type: "client", entity_id: c1.id, body: "Préfère les rapports photo avant 7 h. Stationnement réservé GNM derrière la clinique.", author: "Nadia Benali" });
  await logEvent(db, { type: "demo.loaded", entity_type: "system", entity_id: "", summary: "Données de démonstration chargées", actor });
  return true;
}
