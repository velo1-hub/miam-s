import Link from "next/link";
import { notFound } from "next/navigation";
import { getDB } from "@/lib/db";
import { requireSession } from "@/lib/ops/session";
import { can } from "@/lib/ops/auth";
import { fmtDate, fmtDateTime } from "@/lib/ops/core";
import { maps } from "@/lib/ops/queries";
import { Badge, Card, Field, KV, PageHeader, Textarea } from "@/components/admin/ui";
import { ActionButton, PhotoUpload, SubmitButton, Toggle } from "@/components/admin/client";
import { addPhoto, completeAndReport, createIssueForm, removePhoto, saveVisitNotesForm, setVisitStatus, toggleTask } from "../../actions";

export const dynamic = "force-dynamic";

export default async function VisitPage({ params }: { params: Promise<{ id: string }> }) {
  const s = await requireSession(); const { id } = await params; const db = getDB(); const v = await db.table("visits").get(id); if (!v) notFound();
  if (s.role === "cleaner" && !v.staff_ids.includes(s.sub)) notFound();
  const m = await maps(db); const client = m.client[v.client_id]; const site = m.site[v.site_id]; const contract = v.contract_id ? await db.table("contracts").get(v.contract_id) : null;
  const done = v.tasks.filter((t) => t.done).length; const pct = v.tasks.length ? Math.round((done / v.tasks.length) * 100) : 0;
  const issues = await db.table("issues").list({ where: { visit_id: id } as never });
  return (
    <>
      <PageHeader back={{ href: s.role === "cleaner" ? "/admin/mes-passages" : "/admin/horaire", label: "Horaire" }} eyebrow={`${fmtDate(v.date, { weekday: "long", day: "numeric", month: "long" })} · ${v.start}–${v.end}`} title={site?.name ?? "Passage"} sub={`${client?.name ?? ""} · ${site?.address ?? ""}`}
        actions={<>
          <Badge status={v.status} />
          {v.status === "scheduled" && <ActionButton action={setVisitStatus.bind(null, id, "in_progress")} className="btn btn-dark">Commencer</ActionButton>}
          {(v.status === "scheduled" || v.status === "in_progress") && <ActionButton action={completeAndReport.bind(null, id)} className="btn btn-primary" confirm={pct < 100 ? `Seulement ${pct} % des tâches sont cochées. Terminer et envoyer le rapport quand même?` : undefined}>Terminer et envoyer le rapport</ActionButton>}
          {v.status === "done" && !v.report_sent_at && <ActionButton action={completeAndReport.bind(null, id)} className="btn btn-primary">Envoyer le rapport</ActionButton>}
          {v.status === "done" && v.report_sent_at && <ActionButton action={completeAndReport.bind(null, id)} className="btn btn-ghost">Renvoyer le rapport</ActionButton>}
          {can.manage(s.role) && v.status !== "done" && v.status !== "cancelled" && <ActionButton action={setVisitStatus.bind(null, id, "cancelled")} className="btn btn-ghost" confirm="Annuler ce passage?">Annuler</ActionButton>}
        </>} />
      <div className="grid gap-6 xl:grid-cols-[1.2fr_1fr]">
        <div className="space-y-6">
          <Card title={`Liste de vérification · ${done}/${v.tasks.length}`} action={<span className="text-[13px] font-semibold text-navy-950">{pct} %</span>}>
            <div className="mb-4 h-2 overflow-hidden rounded-full bg-sand-100"><div className="h-full rounded-full bg-leaf transition-[width]" style={{ width: `${pct}%` }} /></div>
            <div className="grid gap-2 sm:grid-cols-2">{v.tasks.map((t, i) => <Toggle key={i} checked={t.done} label={t.label} action={toggleTask.bind(null, id, i)} />)}</div>
            {v.tasks.length === 0 && <p className="text-[13.5px] text-ink-500">Aucune tâche définie. Ajoutez-les dans l'entente.</p>}
          </Card>
          <Card title={`Photos · ${v.photos.length}`} action={<PhotoUpload onUploaded={addPhoto.bind(null, id)} />}>
            {v.photos.length === 0 ? <p className="text-[13.5px] text-ink-500">Prenez les zones clés à la fin du passage : elles partent dans le rapport au client et servent de preuve en cas de litige.</p> : (
              <div className="grid grid-cols-2 gap-3 sm:grid-cols-3 md:grid-cols-4">{v.photos.map((p) => <figure key={p.url} className="group relative overflow-hidden rounded-xl bg-sand-100"><a href={p.url} target="_blank" rel="noreferrer"><img src={p.url} alt={p.caption ?? ""} className="aspect-square w-full object-cover" /></a><figcaption className="flex items-center justify-between px-2 py-1 text-[11px] text-ink-500"><span>{fmtDateTime(p.at)}</span><ActionButton action={removePhoto.bind(null, id, p.url)} className="text-coral" confirm="Retirer cette photo?">Retirer</ActionButton></figcaption></figure>)}</div>
            )}
          </Card>
          <Card title="Notes du passage">
            <form action={saveVisitNotesForm} className="space-y-3"><input type="hidden" name="id" value={id} /><Textarea name="notes" rows={3} defaultValue={v.notes ?? ""} placeholder="Observations, consommables à réapprovisionner, accès…" /><SubmitButton className="btn btn-dark">Enregistrer</SubmitButton></form>
          </Card>
        </div>
        <div className="space-y-6">
          <Card title="Site">
            <KV items={[["Client", client?.name], ["Adresse", site?.address], ["Service", m.serviceName(site?.service ?? "")], ["Superficie", site?.sqft ? `${site.sqft.toLocaleString("fr-CA")} pi²` : "—"], ["Contact sur place", site?.contact_name ? `${site.contact_name} · ${site.contact_phone ?? ""}` : client?.phone], ["Entente", contract ? <Link className="underline" href={`/admin/contrats/${contract.id}`}>{contract.frequency_label}</Link> : v.label ?? "Ponctuel"]]} />
            {site?.access_notes && <div className="mt-4 rounded-xl bg-amber-500/10 p-3 text-[13.5px] text-navy-950"><p className="text-[11px] font-semibold uppercase tracking-wider text-amber-ink">Accès et consignes</p><p className="mt-1 whitespace-pre-wrap">{site.access_notes}</p></div>}
          </Card>
          <Card title="Équipe">
            <div className="flex flex-wrap gap-2">{v.staff_ids.map((sid) => m.staffById[sid]).filter(Boolean).map((st) => <span key={st.id} className="flex items-center gap-2 rounded-full border border-line px-3 py-1.5 text-[13.5px]"><span className="h-2.5 w-2.5 rounded-full" style={{ background: st.color }} />{st.name}{st.phone && <a href={`tel:${st.phone}`} className="text-ink-500">· {st.phone}</a>}</span>)}{v.staff_ids.length === 0 && <span className="text-[13.5px] text-coral">Personne d'assigné.</span>}</div>
            {can.manage(s.role) && <form action={saveVisitNotesForm} className="mt-4 space-y-2"><input type="hidden" name="id" value={id} /><input type="hidden" name="reassign" value="1" /><input type="hidden" name="notes" value={v.notes ?? ""} /><p className="label">Réassigner</p><div className="flex flex-wrap gap-2">{m.staff.filter((x) => x.active && x.role !== "owner").map((x) => <label key={x.id} className="flex items-center gap-2 rounded-full border border-line px-3 py-1.5 text-[13px]"><input type="checkbox" name="staff_ids" value={x.id} defaultChecked={v.staff_ids.includes(x.id)} className="accent-navy-900" />{x.name}</label>)}</div><SubmitButton className="btn btn-ghost">Mettre à jour</SubmitButton></form>}
          </Card>
          <Card title="Chronologie">
            <KV items={[["Commencé", v.started_at ? fmtDateTime(v.started_at) : "—"], ["Terminé", v.completed_at ? fmtDateTime(v.completed_at) : "—"], ["Rapport envoyé", v.report_sent_at ? fmtDateTime(v.report_sent_at) : "—"], ["Problèmes liés", issues.length ? issues.map((i) => i.title).join(", ") : "Aucun"]]} />
          </Card>
          <Card title="Signaler un problème sur ce passage">
            <form action={createIssueForm} className="space-y-3"><input type="hidden" name="client_id" value={v.client_id} /><input type="hidden" name="site_id" value={v.site_id} /><input type="hidden" name="visit_id" value={id} /><input type="hidden" name="reported_by" value="team" />
              <Field label="Titre"><input name="title" required className="field !min-h-[42px] !py-2" placeholder="Ex. : distributeur de savon brisé" /></Field><Field label="Détails"><Textarea name="description" rows={2} /></Field>
              <SubmitButton className="btn btn-ghost">Ouvrir le problème</SubmitButton></form>
          </Card>
        </div>
      </div>
    </>
  );
}
