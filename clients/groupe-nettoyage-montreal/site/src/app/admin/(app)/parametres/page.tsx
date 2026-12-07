import { getDB } from "@/lib/db";
import { requireSession } from "@/lib/ops/session";
import { getSettings } from "@/lib/ops/core";
import { Card, Field, Input, KV, PageHeader, Textarea } from "@/components/admin/ui";
import { SubmitButton } from "@/components/admin/client";
import { loadDemo, saveSettingsForm } from "../actions";

export const dynamic = "force-dynamic";

export default async function SettingsPage() {
  await requireSession(["owner"]); const db = getDB(); const s = await getSettings(db);
  const [clients, events] = await Promise.all([db.table("clients").list({ limit: 1 }), db.table("events").list({ orderBy: "created_at", desc: true, limit: 1 })]);
  const env = { supabase: !!process.env.SUPABASE_URL, resend: !!process.env.RESEND_API_KEY, anthropic: !!process.env.ANTHROPIC_API_KEY, cron: !!process.env.CRON_SECRET };
  return (
    <>
      <PageHeader title="Paramètres" sub="Identité de l'entreprise sur les documents, taxes, délais, numérotation et automatisations." />
      <div className="grid gap-6 xl:grid-cols-[1.3fr_1fr]">
        <Card title="Entreprise et documents">
          <form action={saveSettingsForm} className="grid gap-4 sm:grid-cols-2">
            <Field label="Raison sociale" className="sm:col-span-2"><Input name="company_name" defaultValue={s.company_name} required /></Field>
            <Field label="Adresse" className="sm:col-span-2"><Input name="company_address" defaultValue={s.company_address} /></Field>
            <Field label="Téléphone"><Input name="company_phone" defaultValue={s.company_phone} /></Field><Field label="Courriel"><Input name="company_email" defaultValue={s.company_email} /></Field>
            <Field label="NEQ"><Input name="neq" defaultValue={s.neq ?? ""} /></Field><Field label="Numéro de TPS"><Input name="gst_number" defaultValue={s.gst_number ?? ""} placeholder="123456789 RT0001" /></Field><Field label="Numéro de TVQ"><Input name="qst_number" defaultValue={s.qst_number ?? ""} placeholder="1234567890 TQ0001" /></Field>
            <Field label="Taux TPS (%)"><Input type="number" step="0.001" name="gst_rate" defaultValue={s.gst_rate} /></Field><Field label="Taux TVQ (%)"><Input type="number" step="0.001" name="qst_rate" defaultValue={s.qst_rate} /></Field>
            <Field label="Délai de paiement (jours)"><Input type="number" name="payment_terms_days" defaultValue={s.payment_terms_days} /></Field><Field label="Validité des soumissions (jours)"><Input type="number" name="quote_validity_days" defaultValue={s.quote_validity_days} /></Field>
            <Field label="Préfixe soumissions"><Input name="quote_prefix" defaultValue={s.quote_prefix} /></Field><Field label="Préfixe factures"><Input name="invoice_prefix" defaultValue={s.invoice_prefix} /></Field>
            <Field label="Heure de début par défaut"><Input type="time" name="default_start_time" defaultValue={s.default_start_time} /></Field><Field label="Rappel au client (heures avant)"><Input type="number" name="reminder_hours_before" defaultValue={s.reminder_hours_before} /></Field>
            <Field label="Pied des rapports photo" className="sm:col-span-2"><Textarea name="report_footer" rows={2} defaultValue={s.report_footer ?? ""} /></Field>
            <div className="sm:col-span-2"><SubmitButton>Enregistrer</SubmitButton></div>
          </form>
        </Card>
        <div className="space-y-6">
          <Card title="Numérotation"><KV items={[["Prochaine soumission", `${s.quote_prefix}-${new Date().getFullYear()}-${String(s.seq_quote + 1).padStart(4, "0")}`], ["Prochaine facture", `${s.invoice_prefix}-${new Date().getFullYear()}-${String(s.seq_invoice + 1).padStart(4, "0")}`]]} /></Card>
          <Card title="Intégrations">
            <ul className="space-y-2 text-[14px]">{[["Base de données Supabase", env.supabase, "Sans elle, les données vivent dans un fichier local (éphémère sur Vercel)."], ["Courriels Resend", env.resend, "Rapports photo, soumissions, factures, rappels et accusés de réception."], ["Assistant Claude", env.anthropic, "Qualifie les visiteurs du site et planifie les visites."], ["Automatisations (CRON_SECRET)", env.cron, "Horaire à 4 semaines, rappels J-1, retards de paiement, factures du mois."]].map(([k, ok, d]) => <li key={String(k)} className="flex items-start gap-3"><span className={`mt-1 h-2.5 w-2.5 shrink-0 rounded-full ${ok ? "bg-leaf" : "bg-coral"}`} /><div><p className="font-medium text-navy-950">{k} <span className="text-[12px] text-ink-500">{ok ? "· configuré" : "· non configuré"}</span></p><p className="text-[12.5px] text-ink-500">{d}</p></div></li>)}</ul>
          </Card>
          <Card title="Exports CSV"><div className="flex flex-wrap gap-2">{["clients", "sites", "contracts", "visits", "invoices", "leads", "issues", "quotes"].map((t) => <a key={t} href={`/api/admin/export?table=${t}`} className="chip">{t}</a>)}</div></Card>
          <Card title="Données de démonstration"><p className="text-[13.5px] text-ink-600">{clients.length ? "Le système contient des données. La démonstration ne peut se charger que sur une base vide." : "Charge 5 clients, 4 membres d'équipe, des ententes, 5 semaines d'historique, des factures et des problèmes."}</p>{!clients.length && <form action={loadDemo} className="mt-3"><SubmitButton className="btn btn-dark">Charger la démonstration</SubmitButton></form>}{events[0] && <p className="mt-3 text-[12px] text-ink-500">Dernier événement : {events[0].summary}</p>}</Card>
        </div>
      </div>
    </>
  );
}
