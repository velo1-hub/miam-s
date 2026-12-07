import type { Client, Site } from "@/lib/db/types";
import { SERVICES } from "@/content/services";
import { Field, Input, Select, Textarea } from "./ui";
import { SubmitButton } from "./client";
import { saveClientForm, saveSiteForm } from "@/app/admin/(app)/actions";

export function ClientForm({ c, withSite = false }: { c?: Client; withSite?: boolean }) {
  return (
    <form action={saveClientForm} className="grid gap-4 sm:grid-cols-2">
      {c && <input type="hidden" name="id" value={c.id} />}
      <Field label="Entreprise ou organisation" className="sm:col-span-2"><Input name="name" required defaultValue={c?.name ?? ""} /></Field>
      <Field label="Personne-ressource"><Input name="contact_name" required defaultValue={c?.contact_name ?? ""} /></Field>
      <Field label="Téléphone"><Input name="phone" defaultValue={c?.phone ?? ""} /></Field>
      <Field label="Courriel"><Input type="email" name="email" required defaultValue={c?.email ?? ""} /></Field>
      <Field label="Courriel de facturation (si différent)"><Input type="email" name="billing_email" defaultValue={c?.billing_email ?? ""} /></Field>
      <Field label="Adresse de facturation" className="sm:col-span-2"><Input name="billing_address" defaultValue={c?.billing_address ?? ""} /></Field>
      <Field label="Statut"><Select name="status" defaultValue={c?.status ?? "prospect"}><option value="prospect">Prospect</option><option value="active">Actif</option><option value="paused">En pause</option><option value="churned">Parti</option></Select></Field>
      <Field label="Langue"><Select name="language" defaultValue={c?.language ?? "fr"}><option value="fr">Français</option><option value="en">English</option></Select></Field>
      <Field label="Délai de paiement (jours, vide = défaut)"><Input type="number" name="payment_terms_days" defaultValue={c?.payment_terms_days ?? ""} /></Field>
      <Field label="Notes internes" className="sm:col-span-2"><Textarea name="notes" rows={3} defaultValue={c?.notes ?? ""} /></Field>
      {withSite && (<>
        <div className="sm:col-span-2 border-t border-line pt-4"><p className="text-[13px] font-semibold uppercase tracking-wider text-ink-500">Premier site</p></div>
        <Field label="Nom du site"><Input name="site_name" placeholder="Ex. : Siège social" /></Field>
        <Field label="Service"><Select name="site_service" defaultValue="office">{SERVICES.map((s) => <option key={s.id} value={s.id}>{s.name.fr}</option>)}</Select></Field>
        <Field label="Adresse des locaux" className="sm:col-span-2"><Input name="site_address" /></Field>
        <Field label="Superficie (pi²)"><Input type="number" name="site_sqft" /></Field>
      </>)}
      <div className="sm:col-span-2"><SubmitButton>{c ? "Enregistrer" : "Créer le client"}</SubmitButton></div>
    </form>
  );
}
export function SiteForm({ clientId, s }: { clientId: string; s?: Site }) {
  return (
    <form action={saveSiteForm} className="grid gap-3 sm:grid-cols-2">
      <input type="hidden" name="client_id" value={clientId} />{s && <input type="hidden" name="id" value={s.id} />}
      <Field label="Nom du site"><Input name="name" required defaultValue={s?.name ?? ""} /></Field>
      <Field label="Service"><Select name="service" defaultValue={s?.service ?? "office"}>{SERVICES.map((x) => <option key={x.id} value={x.id}>{x.name.fr}</option>)}</Select></Field>
      <Field label="Adresse" className="sm:col-span-2"><Input name="address" required defaultValue={s?.address ?? ""} /></Field>
      <Field label="Superficie (pi²)"><Input type="number" name="sqft" defaultValue={s?.sqft ?? ""} /></Field>
      <Field label="Étages"><Input type="number" name="floors" defaultValue={s?.floors ?? ""} /></Field>
      <Field label="Contact sur place"><Input name="contact_name" defaultValue={s?.contact_name ?? ""} /></Field>
      <Field label="Téléphone sur place"><Input name="contact_phone" defaultValue={s?.contact_phone ?? ""} /></Field>
      <Field label="Accès, alarme, consignes (visibles par l'équipe)" className="sm:col-span-2"><Textarea name="access_notes" rows={2} defaultValue={s?.access_notes ?? ""} /></Field>
      {s && <Field label="Actif"><Select name="active" defaultValue={s.active ? "1" : "0"}><option value="1">Oui</option><option value="0">Non</option></Select></Field>}
      <div className="sm:col-span-2"><SubmitButton className="btn btn-dark">{s ? "Enregistrer le site" : "Ajouter le site"}</SubmitButton></div>
    </form>
  );
}
