import { useState, type FormEvent } from 'react'
import { supabase } from '../supabase'
import { useStore } from '../store'
import type { Dossier, DossierStatus, Lead } from '../types'
import { DOSSIER_STATUS, KIND } from '../labels'
import { isEmail } from '../util'
import { Field } from './ui'

function defaultTitle(kind: string, year: number | null) {
  const names: Record<string, string> = {
    impot_particulier: 'Déclaration de revenus',
    travailleur_autonome: 'Revenus de travail autonome',
    impot_societe: 'Impôt de la société',
    taxes: 'Taxes TPS/TVQ',
    etats_financiers: 'États financiers',
    tenue_de_livres: 'Tenue de livres',
    lettre_fisc: 'Lettre du fisc',
    autre: 'Dossier',
  }
  return year ? `${names[kind] ?? 'Dossier'} ${year}` : (names[kind] ?? 'Dossier')
}

export function ClientForm({ existing, fromLead, copyFrom, onDone }: { existing?: Dossier; fromLead?: Lead; copyFrom?: Dossier; onDone: (d?: Dossier) => void }) {
  const { reload, toast } = useStore()
  const lastYear = new Date().getFullYear() - 1
  const kind0 = existing?.kind ?? copyFrom?.kind ?? (fromLead?.audience === 'entreprise' ? 'impot_societe' : 'impot_particulier')
  const [name, setName] = useState(existing?.client_name ?? copyFrom?.client_name ?? fromLead?.name ?? '')
  const [email, setEmail] = useState(existing?.client_email ?? copyFrom?.client_email ?? fromLead?.email ?? '')
  const [phone, setPhone] = useState(existing?.client_phone ?? copyFrom?.client_phone ?? fromLead?.phone ?? '')
  const [kind, setKind] = useState(kind0)
  const [year, setYear] = useState<number | null>(existing ? existing.tax_year : lastYear)
  const [title, setTitle] = useState(existing?.title ?? '')
  const [status, setStatus] = useState<DossierStatus>(existing?.status ?? 'ouvert')
  const [due, setDue] = useState(existing?.due_date ?? '')
  const [nextStep, setNextStep] = useState(existing?.next_step ?? (fromLead?.topic ? `Premier contact : ${fromLead.topic}` : ''))
  const [busy, setBusy] = useState(false)
  const placeholder = defaultTitle(kind, year)

  async function submit(e: FormEvent) {
    e.preventDefault()
    if (!name.trim()) return toast('Indiquez le nom du client.', 'err')
    if (!isEmail(email)) return toast('Un courriel valide est requis (il sert aussi au portail client).', 'err')
    setBusy(true)
    try {
      const row = {
        client_name: name.trim().slice(0, 160),
        client_email: email.trim().toLowerCase(),
        client_phone: phone.trim() || null,
        kind,
        tax_year: year,
        title: (title.trim() || placeholder).slice(0, 160),
        status,
        due_date: due || null,
        next_step: nextStep.trim().slice(0, 500),
        ...(fromLead ? { lead_id: fromLead.id } : {}),
      }
      const res = existing
        ? await supabase.from('dossiers').update(row).eq('id', existing.id).select().single()
        : await supabase.from('dossiers').insert(row).select().single()
      if (res.error) throw res.error
      if (fromLead) await supabase.from('leads').update({ status: 'client' }).eq('id', fromLead.id)
      await reload()
      toast(existing ? 'Client mis à jour' : 'Client créé')
      onDone(res.data as Dossier)
    } catch (err) {
      toast(err instanceof Error ? err.message : "Impossible d'enregistrer", 'err')
    } finally {
      setBusy(false)
    }
  }

  return (
    <form onSubmit={submit} className="form">
      <Field label="Nom du client ou de l'entreprise" full>
        <input value={name} onChange={(e) => setName(e.target.value)} required maxLength={160} autoComplete="off" />
      </Field>
      <Field label="Courriel" hint="Sert aussi à l'accès au portail client">
        <input value={email} onChange={(e) => setEmail(e.target.value)} type="email" required maxLength={200} autoComplete="off" />
      </Field>
      <Field label="Téléphone">
        <input value={phone ?? ''} onChange={(e) => setPhone(e.target.value)} inputMode="tel" maxLength={40} autoComplete="off" />
      </Field>
      <Field label="Type de dossier">
        <select value={kind} onChange={(e) => setKind(e.target.value)}>
          {Object.entries(KIND).map(([k, v]) => (
            <option key={k} value={k}>
              {v}
            </option>
          ))}
        </select>
      </Field>
      <Field label="Année d'imposition">
        <select value={year ?? ''} onChange={(e) => setYear(e.target.value ? Number(e.target.value) : null)}>
          <option value="">—</option>
          {Array.from({ length: 8 }, (_, i) => lastYear + 1 - i).map((y) => (
            <option key={y} value={y}>
              {y}
            </option>
          ))}
        </select>
      </Field>
      <Field label="Titre du dossier" full>
        <input value={title} onChange={(e) => setTitle(e.target.value)} placeholder={placeholder} maxLength={160} />
      </Field>
      {existing && (
        <Field label="Étape">
          <select value={status} onChange={(e) => setStatus(e.target.value as DossierStatus)}>
            {Object.entries(DOSSIER_STATUS).map(([k, v]) => (
              <option key={k} value={k}>
                {v}
              </option>
            ))}
          </select>
        </Field>
      )}
      <Field label="Échéance">
        <input type="date" value={due} onChange={(e) => setDue(e.target.value)} />
      </Field>
      <Field label="Prochaine étape" full>
        <input value={nextStep} onChange={(e) => setNextStep(e.target.value)} maxLength={500} placeholder="Ex. recevoir les feuillets T4" />
      </Field>
      <div className="form-actions full">
        <span className="spacer" />
        <button type="button" className="btn ghost" onClick={() => onDone()}>
          Annuler
        </button>
        <button type="submit" className="btn primary" disabled={busy}>
          {busy ? 'Enregistrement…' : existing ? 'Enregistrer' : 'Créer le client'}
        </button>
      </div>
    </form>
  )
}
