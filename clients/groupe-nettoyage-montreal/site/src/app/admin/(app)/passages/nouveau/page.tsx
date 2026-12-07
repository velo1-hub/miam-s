import { getDB } from "@/lib/db";
import { requireSession } from "@/lib/ops/session";
import { addDays, todayISO } from "@/lib/ops/core";
import { maps } from "@/lib/ops/queries";
import { Card, Field, Input, PageHeader, Select, Textarea } from "@/components/admin/ui";
import { SubmitButton } from "@/components/admin/client";
import { createVisitForm } from "../../actions";

export const dynamic = "force-dynamic";

export default async function NewVisit({ searchParams }: { searchParams: Promise<{ site?: string; date?: string }> }) {
  await requireSession(["owner", "manager"]); const sp = await searchParams; const m = await maps(getDB());
  return (
    <>
      <PageHeader back={{ href: "/admin/horaire", label: "Horaire" }} title="Passage ponctuel" sub="Un passage hors entente : grand ménage, remise de clés, livraison de chantier, reprise après un problème." />
      <Card>
        <form action={createVisitForm} className="grid gap-4 sm:grid-cols-2">
          <Field label="Site" className="sm:col-span-2"><Select name="site_id" required defaultValue={sp.site ?? ""}><option value="" disabled>Choisir…</option>{m.sites.filter((x) => x.active).map((x) => <option key={x.id} value={x.id}>{m.client[x.client_id]?.name} · {x.name}</option>)}</Select></Field>
          <Field label="Libellé"><Input name="label" placeholder="Ex. : Remise de clés app. 302" /></Field>
          <Field label="Date"><Input type="date" name="date" required defaultValue={sp.date ?? addDays(todayISO(), 1)} /></Field>
          <Field label="Heure de début"><Input type="time" name="start" defaultValue="18:00" /></Field>
          <Field label="Durée (heures)"><Input type="number" name="duration_h" step="0.5" min="0.5" defaultValue="2" /></Field>
          <Field label="Équipe" className="sm:col-span-2"><div className="flex flex-wrap gap-2">{m.staff.filter((x) => x.active && x.role !== "owner").map((x) => <label key={x.id} className="flex items-center gap-2 rounded-full border border-line px-3 py-1.5 text-[13px]"><input type="checkbox" name="staff_ids" value={x.id} className="accent-navy-900" />{x.name}</label>)}</div></Field>
          <Field label="Tâches (une par ligne, sinon la liste du service)" className="sm:col-span-2"><Textarea name="tasks" rows={4} /></Field>
          <Field label="Notes" className="sm:col-span-2"><Textarea name="notes" rows={2} /></Field>
          <div className="sm:col-span-2"><SubmitButton>Créer le passage</SubmitButton></div>
        </form>
      </Card>
    </>
  );
}
