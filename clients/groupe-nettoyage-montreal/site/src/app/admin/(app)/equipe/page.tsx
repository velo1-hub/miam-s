import { getDB } from "@/lib/db";
import { requireSession } from "@/lib/ops/session";
import { addDays, todayISO } from "@/lib/ops/core";
import { initials } from "@/lib/ops/queries";
import { Badge, Card, Field, Input, PageHeader, Select, Textarea } from "@/components/admin/ui";
import { ActionButton, SubmitButton } from "@/components/admin/client";
import { saveStaffForm, toggleStaff } from "../actions";

export const dynamic = "force-dynamic";
const COLORS = ["#0f766e", "#b45309", "#1d4ed8", "#7c3aed", "#be123c", "#15803d", "#0f1424"];

export default async function Team() {
  const s = await requireSession(["owner", "manager"]); const db = getDB(); const today = todayISO();
  const [staff, visits] = await Promise.all([db.table("staff").list({ orderBy: "name" }), db.table("visits").list({ range: { col: "date", from: addDays(today, -28), to: addDays(today, 7) } })]);
  const load = (id: string) => { const mine = visits.filter((v) => v.staff_ids.includes(id)); return { week: mine.filter((v) => v.date >= today && v.date <= addDays(today, 7) && v.status !== "cancelled").length, done: mine.filter((v) => v.status === "done").length, hours: Math.round(mine.filter((v) => v.status === "done").reduce((a, v) => { const [h1, m1] = v.start.split(":").map(Number); const [h2, m2] = v.end.split(":").map(Number); return a + ((h2 * 60 + m2 - h1 * 60 - m1 + 1440) % 1440) / 60; }, 0)) }; };
  return (
    <>
      <PageHeader title="Équipe" sub="Comptes, rôles et NIP de connexion. Les préposé(e)s voient leurs passages, cochent les listes et prennent les photos depuis leur téléphone." />
      <div className="grid gap-6 xl:grid-cols-[1.4fr_1fr]">
        <div className="space-y-4">
          {staff.map((x) => { const l = load(x.id); return (
            <Card key={x.id}>
              <div className="flex flex-wrap items-start justify-between gap-3">
                <div className="flex items-center gap-3"><span className="flex h-12 w-12 items-center justify-center rounded-full text-[14px] font-semibold text-white" style={{ background: x.color }}>{initials(x.name)}</span><div><p className="text-[16px] font-semibold text-navy-950">{x.name}</p><p className="text-[13px] text-ink-500">{x.phone ?? "—"}{x.email ? ` · ${x.email}` : ""}</p></div></div>
                <div className="flex items-center gap-2"><Badge status={x.role} />{!x.active && <Badge status="paused">Inactif</Badge>}{x.pin_hash ? <span className="text-[12px] text-ink-500">NIP défini</span> : <span className="text-[12px] font-semibold text-coral">Aucun NIP</span>}</div>
              </div>
              <div className="mt-4 grid grid-cols-3 gap-3 text-center">{[["Cette semaine", `${l.week} passages`], ["28 derniers jours", `${l.done} effectués`], ["Heures (28 j)", `${l.hours} h`]].map(([k, v]) => <div key={k} className="rounded-xl bg-sand-50 p-2.5"><p className="text-[11px] uppercase tracking-wider text-ink-500">{k}</p><p className="text-[14px] font-semibold text-navy-950">{v}</p></div>)}</div>
              <details className="mt-4"><summary className="cursor-pointer text-[13px] font-semibold text-amber-ink">Modifier</summary>
                <form action={saveStaffForm} className="mt-3 grid gap-3 sm:grid-cols-2"><input type="hidden" name="id" value={x.id} />
                  <Field label="Nom"><Input name="name" defaultValue={x.name} required /></Field><Field label="Rôle"><Select name="role" defaultValue={x.role}>{s.role === "owner" && <option value="owner">Propriétaire</option>}<option value="manager">Gestionnaire</option><option value="cleaner">Préposé(e)</option></Select></Field>
                  <Field label="Téléphone"><Input name="phone" defaultValue={x.phone ?? ""} /></Field><Field label="Courriel"><Input name="email" defaultValue={x.email ?? ""} /></Field>
                  <Field label="Nouveau NIP (4 à 8 chiffres, vide = inchangé)"><Input name="pin" inputMode="numeric" pattern="[0-9]{4,8}" /></Field><Field label="Couleur"><Select name="color" defaultValue={x.color}>{COLORS.map((c) => <option key={c} value={c}>{c}</option>)}</Select></Field>
                  <Field label="Notes" className="sm:col-span-2"><Textarea name="notes" rows={2} defaultValue={x.notes ?? ""} /></Field>
                  <div className="flex gap-2 sm:col-span-2"><SubmitButton className="btn btn-dark">Enregistrer</SubmitButton><ActionButton action={toggleStaff.bind(null, x.id, !x.active)} className="btn btn-ghost">{x.active ? "Désactiver" : "Réactiver"}</ActionButton></div>
                </form></details>
            </Card>); })}
        </div>
        <Card title="Ajouter un membre">
          <form action={saveStaffForm} className="space-y-3">
            <Field label="Nom complet"><Input name="name" required /></Field>
            <Field label="Rôle"><Select name="role" defaultValue="cleaner"><option value="cleaner">Préposé(e)</option><option value="manager">Gestionnaire</option>{s.role === "owner" && <option value="owner">Propriétaire</option>}</Select></Field>
            <Field label="Téléphone"><Input name="phone" /></Field>
            <Field label="Courriel"><Input name="email" /></Field>
            <Field label="NIP de connexion (4 à 8 chiffres)" hint="À communiquer en personne. Chaque membre a le sien; les actions sont signées de son nom."><Input name="pin" inputMode="numeric" pattern="[0-9]{4,8}" required /></Field>
            <Field label="Couleur dans l'horaire"><Select name="color" defaultValue={COLORS[staff.length % COLORS.length]}>{COLORS.map((c) => <option key={c} value={c}>{c}</option>)}</Select></Field>
            <SubmitButton>Créer le compte</SubmitButton>
          </form>
        </Card>
      </div>
    </>
  );
}
