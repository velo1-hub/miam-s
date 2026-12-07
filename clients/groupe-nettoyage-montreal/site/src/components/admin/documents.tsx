import type { Client, Invoice, Quote, Settings, Site } from "@/lib/db/types";
import { fmtDate, money } from "@/lib/ops/core";
import { SERVICES } from "@/content/services";
import { Logo } from "@/components/Logo";
import { PrintButton } from "./client";

/** Letter-size documents shared by the back office (print to PDF) and the client portal. */
function Sheet({ children, kind, number, settings }: { children: React.ReactNode; kind: string; number: string; settings: Settings }) {
  return (
    <div className="min-h-screen bg-sand-50 py-8 print:bg-white print:py-0">
      <div className="mx-auto mb-4 flex max-w-[8.5in] justify-end gap-2 px-4 print:hidden"><PrintButton /></div>
      <article className="mx-auto max-w-[8.5in] bg-white p-[0.75in] text-[13px] leading-relaxed text-ink-900 shadow-soft print:max-w-none print:p-0 print:shadow-none">
        <header className="flex items-start justify-between gap-6 border-b-2 border-navy-950 pb-6">
          <div className="flex items-center gap-3"><Logo size={48} /><div><p className="font-display text-[18px] font-semibold text-navy-950">{settings.company_name}</p><p className="text-[12px] text-ink-600">{settings.company_address}<br />{settings.company_phone} · {settings.company_email}</p>{(settings.neq || settings.gst_number) && <p className="text-[11px] text-ink-500">{settings.neq ? `NEQ ${settings.neq} · ` : ""}{settings.gst_number ? `TPS ${settings.gst_number} · ` : ""}{settings.qst_number ? `TVQ ${settings.qst_number}` : ""}</p>}</div></div>
          <div className="text-right"><p className="eyebrow">{kind}</p><p className="font-display text-[26px] font-semibold text-navy-950">{number}</p></div>
        </header>
        {children}
        <footer className="mt-10 border-t border-line pt-4 text-[11px] text-ink-500">{settings.company_name} · Assurance responsabilité civile commerciale · Employés déclarés à la CNESST · Merci de votre confiance.</footer>
      </article>
    </div>
  );
}

export function QuoteDocument({ q, client, site, settings, acceptForm }: { q: Quote; client: Client; site: Site; settings: Settings; acceptForm?: React.ReactNode }) {
  const svc = SERVICES.find((s) => s.id === q.service)?.name.fr ?? q.service; const tax = (q.monthly * (settings.gst_rate + settings.qst_rate)) / 100;
  return (
    <Sheet kind="Soumission" number={q.number} settings={settings}>
      <section className="mt-6 grid grid-cols-2 gap-6">
        <div><p className="eyebrow">Préparée pour</p><p className="mt-1 font-semibold text-navy-950">{client.name}</p><p>{client.contact_name}<br />{client.email}{client.phone ? <><br />{client.phone}</> : null}</p></div>
        <div><p className="eyebrow">Locaux</p><p className="mt-1 font-semibold text-navy-950">{site.name}</p><p>{site.address}{site.sqft ? <><br />{site.sqft.toLocaleString("fr-CA")} pi²</> : null}</p><p className="mt-2 text-[12px] text-ink-500">Date : {fmtDate(q.created_at, { day: "numeric", month: "long", year: "numeric" })} · Valide jusqu'au {fmtDate(q.valid_until, { day: "numeric", month: "long", year: "numeric" })}</p></div>
      </section>
      <section className="mt-8"><h2 className="font-display text-[18px] font-semibold text-navy-950">{svc}</h2><p className="mt-1">{q.frequency_label}, à partir de {q.start_time}, environ {q.duration_h} h par passage. Équipe attitrée, rapport photo après chaque passage.</p></section>
      <section className="mt-6"><h3 className="text-[12px] font-semibold uppercase tracking-wider text-ink-500">À chaque passage</h3><ul className="mt-2 grid grid-cols-2 gap-x-6 gap-y-1">{q.tasks.map((t) => <li key={t} className="flex gap-2"><span className="text-amber-500">■</span>{t}</li>)}</ul></section>
      <section className="mt-8 rounded-xl bg-sand-50 p-5">
        <table className="w-full text-[13.5px]"><tbody>
          <tr><td className="py-1">Prix par passage</td><td className="py-1 text-right font-semibold">{money(q.per_visit)}</td></tr>
          <tr><td className="py-1">Passages par mois (moyenne)</td><td className="py-1 text-right">{q.visits_per_month}</td></tr>
          <tr className="border-t border-line"><td className="py-2 font-semibold text-navy-950">{q.billing === "monthly" ? "Forfait mensuel" : "Montant mensuel estimé (facturé au passage)"}</td><td className="py-2 text-right font-display text-[20px] font-semibold text-navy-950">{money(q.monthly)}</td></tr>
          <tr><td className="py-1 text-ink-600">TPS ({settings.gst_rate} %) + TVQ ({settings.qst_rate} %)</td><td className="py-1 text-right text-ink-600">{money(tax)}</td></tr>
          <tr><td className="py-1 text-ink-600">Total mensuel taxes incluses</td><td className="py-1 text-right text-ink-600">{money(q.monthly + tax)}</td></tr>
        </tbody></table>
      </section>
      {q.notes && <section className="mt-6 whitespace-pre-wrap text-[12.5px] text-ink-700">{q.notes}</section>}
      <section className="mt-6 text-[12px] text-ink-600"><p>Entente mensuelle sans durée minimale, résiliable avec 30 jours de préavis. Facturation mensuelle, payable à {settings.payment_terms_days} jours. Un oubli signalé dans les 24 heures est corrigé sans frais; si le client demeure insatisfait, le passage est crédité.</p></section>
      {acceptForm ?? <section className="mt-10 grid grid-cols-2 gap-10 text-[12px]"><div><p className="border-b border-ink-900 pb-8">Signature du client</p><p className="mt-1 text-ink-500">Nom, titre et date</p></div><div><p className="border-b border-ink-900 pb-8">Pour {settings.company_name}</p><p className="mt-1 text-ink-500">Date</p></div></section>}
    </Sheet>
  );
}

export function InvoiceDocument({ i, client, settings }: { i: Invoice; client: Client; settings: Settings }) {
  return (
    <Sheet kind={i.status === "void" ? "Facture annulée" : "Facture"} number={i.number} settings={settings}>
      <section className="mt-6 grid grid-cols-2 gap-6">
        <div><p className="eyebrow">Facturé à</p><p className="mt-1 font-semibold text-navy-950">{client.name}</p><p>{client.contact_name}<br />{client.billing_address ?? ""}<br />{client.billing_email || client.email}</p></div>
        <div className="text-right"><p><span className="text-ink-500">Date :</span> {fmtDate(i.issued_at ?? i.created_at, { day: "numeric", month: "long", year: "numeric" })}</p><p><span className="text-ink-500">Période :</span> {fmtDate(i.period_start, { day: "numeric", month: "long" })} au {fmtDate(i.period_end, { day: "numeric", month: "long", year: "numeric" })}</p><p><span className="text-ink-500">Échéance :</span> <strong>{fmtDate(i.due_date, { day: "numeric", month: "long", year: "numeric" })}</strong></p>{i.status === "paid" && <p className="mt-2 inline-block rounded-full bg-leaf/15 px-3 py-1 text-[12px] font-semibold text-leaf">Payée{i.paid_at ? ` le ${fmtDate(i.paid_at, { day: "numeric", month: "long" })}` : ""}</p>}</div>
      </section>
      <table className="mt-8 w-full text-[13.5px]">
        <thead><tr className="border-b-2 border-navy-950 text-left text-[11.5px] uppercase tracking-wider text-ink-500"><th className="py-2">Description</th><th className="py-2 text-right">Qté</th><th className="py-2 text-right">Prix unitaire</th><th className="py-2 text-right">Montant</th></tr></thead>
        <tbody className="divide-y divide-line">{i.lines.map((l, k) => <tr key={k}><td className="py-2.5">{l.label}</td><td className="py-2.5 text-right">{l.qty}</td><td className="py-2.5 text-right">{money(l.unit)}</td><td className="py-2.5 text-right">{money(l.amount)}</td></tr>)}</tbody>
      </table>
      <div className="mt-6 ml-auto max-w-xs text-[13.5px]">
        {i.credit ? <div className="flex justify-between py-1 text-coral"><span>Crédit (garantie)</span><span>−{money(i.credit)}</span></div> : null}
        <div className="flex justify-between py-1"><span>Sous-total</span><span>{money(i.subtotal)}</span></div>
        <div className="flex justify-between py-1"><span>TPS {settings.gst_rate} %{settings.gst_number ? ` · ${settings.gst_number}` : ""}</span><span>{money(i.gst)}</span></div>
        <div className="flex justify-between py-1"><span>TVQ {settings.qst_rate} %{settings.qst_number ? ` · ${settings.qst_number}` : ""}</span><span>{money(i.qst)}</span></div>
        <div className="mt-1 flex justify-between border-t-2 border-navy-950 py-2 font-display text-[20px] font-semibold text-navy-950"><span>Total</span><span>{money(i.total)}</span></div>
      </div>
      {i.notes && <p className="mt-6 whitespace-pre-wrap text-[12.5px] text-ink-700">{i.notes}</p>}
      <p className="mt-6 text-[12px] text-ink-600">Paiement par virement Interac à {settings.company_email} (indiquez le numéro de facture) ou par chèque à l'ordre de {settings.company_name}. Des frais de 2 % par mois s'appliquent aux soldes en retard.</p>
    </Sheet>
  );
}
