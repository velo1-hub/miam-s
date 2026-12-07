import { Icon } from './Icon'
import { useMemo, useState, type FormEvent } from 'react'
import { supabase } from '../supabase'
import { useStore } from '../store'
import type { Appt, ApptStatus, Mode } from '../types'
import { APPT_STATUS, MODE } from '../labels'
import { TIMES, cleanEmail, downloadIcs, fmtTime, fromDateTime, isEmail, overlaps, toHHMM, toISODate } from '../util'
import { confirmMailHref } from '../booking'
import { Field } from './ui'

const DURATIONS: Record<number, string> = { 15: '15 min', 30: '30 min', 45: '45 min', 60: '1 h', 90: '1 h 30', 120: '2 h' }

export type ApptPrefill = {
  client_name?: string
  client_email?: string | null
  client_phone?: string | null
  dossier_id?: string | null
  lead_id?: string | null
  request_id?: string | null
  date?: string
  time?: string
  duration_min?: number
  mode?: Mode
  topic?: string
  notes?: string
  /** Langue du client, pour le courriel de confirmation. */
  lang?: string
}

/** Prochain jour ouvrable, à 10 h. */
function nextSlot() {
  const d = new Date()
  d.setDate(d.getDate() + 1)
  while (d.getDay() === 0 || d.getDay() === 6) d.setDate(d.getDate() + 1)
  return { date: toISODate(d), time: '10:00' }
}

export function AppointmentForm({ existing, prefill, onDone }: { existing?: Appt; prefill?: ApptPrefill; onDone: () => void }) {
  const { appts, dossiers, leads, reload, toast } = useStore()
  const start = existing ? new Date(existing.starts_at) : null
  const next = nextSlot()
  const [name, setName] = useState(existing?.client_name ?? prefill?.client_name ?? '')
  const [email, setEmail] = useState(existing?.client_email ?? prefill?.client_email ?? '')
  const [phone, setPhone] = useState(existing?.client_phone ?? prefill?.client_phone ?? '')
  const [dossierId, setDossierId] = useState<string | null>(existing?.dossier_id ?? prefill?.dossier_id ?? null)
  const [date, setDate] = useState(start ? toISODate(start) : (prefill?.date ?? next.date))
  const [time, setTime] = useState(start ? toHHMM(start) : (prefill?.time ?? next.time))
  const [duration, setDuration] = useState(existing?.duration_min ?? prefill?.duration_min ?? 30)
  const [mode, setMode] = useState<Mode>(existing?.mode ?? prefill?.mode ?? 'bureau')
  const [topic, setTopic] = useState(existing?.topic ?? prefill?.topic ?? '')
  const [notes, setNotes] = useState(existing?.notes ?? prefill?.notes ?? '')
  const [status, setStatus] = useState<ApptStatus>(existing?.status ?? 'prevu')
  const [busy, setBusy] = useState(false)
  const [saved, setSaved] = useState<Appt | null>(null)
  const [confirmDelete, setConfirmDelete] = useState(false)

  const canPickDossier = !existing && !prefill?.lead_id && !prefill?.request_id && !prefill?.dossier_id
  const times = TIMES.includes(time) ? TIMES : [...TIMES, time].sort()
  const clashes = useMemo(() => {
    if (!date || !time || status !== 'prevu') return []
    const slot = { starts_at: fromDateTime(date, time).toISOString(), duration_min: duration }
    return appts.filter((a) => a.id !== existing?.id && a.status === 'prevu' && overlaps(slot, a))
  }, [appts, date, time, duration, status, existing?.id])
  const weekend = (() => {
    const wd = fromDateTime(date, '12:00').getDay()
    return wd === 0 || wd === 6
  })()
  // Langue du courriel de confirmation : celle de la demande d'origine quand on la connaît.
  const leadId = existing?.lead_id ?? prefill?.lead_id ?? null
  const lang = prefill?.lang ?? leads.find((l) => l.id === leadId)?.lang ?? 'fr'

  function pickDossier(id: string) {
    if (!id) {
      setDossierId(null)
      return
    }
    const d = dossiers.find((x) => x.id === id)
    if (!d) return
    setDossierId(d.id)
    setName(d.client_name)
    setEmail(d.client_email)
    setPhone(d.client_phone ?? '')
    if (!topic) setTopic(d.title)
  }

  async function submit(e: FormEvent) {
    e.preventDefault()
    if (!name.trim()) return toast('Indiquez le nom du client.', 'err')
    if (email.trim() && !isEmail(email)) return toast('Le courriel ne semble pas valide.', 'err')
    setBusy(true)
    try {
      const row = {
        starts_at: fromDateTime(date, time).toISOString(),
        duration_min: duration,
        mode,
        status,
        client_name: name.trim().slice(0, 160),
        client_email: cleanEmail(email),
        client_phone: phone.trim() || null,
        topic: topic.trim().slice(0, 200),
        notes: notes.trim().slice(0, 2000),
        dossier_id: dossierId,
        lead_id: existing?.lead_id ?? prefill?.lead_id ?? null,
        request_id: existing?.request_id ?? prefill?.request_id ?? null,
      }
      const res = existing
        ? await supabase.from('appointments').update(row).eq('id', existing.id).select().single()
        : await supabase.from('appointments').insert(row).select().single()
      if (res.error) throw res.error
      if (!existing && prefill?.request_id) {
        const r = await supabase
          .from('appointment_requests')
          .update({ status: 'confirme', confirmed_at: new Date().toISOString(), duration_min: duration })
          .eq('id', prefill.request_id)
        if (r.error) throw r.error
      }
      if (!existing && prefill?.lead_id) {
        await supabase.from('leads').update({ status: 'contacte' }).eq('id', prefill.lead_id).in('status', ['nouveau', 'rdv_a_confirmer'])
      }
      await reload()
      setSaved(res.data as Appt)
      toast(existing ? 'Rendez-vous mis à jour' : 'Rendez-vous enregistré')
    } catch (err) {
      toast(err instanceof Error ? err.message : "Impossible d'enregistrer", 'err')
    } finally {
      setBusy(false)
    }
  }

  async function remove() {
    if (!existing) return
    setBusy(true)
    const { error } = await supabase.from('appointments').delete().eq('id', existing.id)
    setBusy(false)
    if (error) return toast(error.message, 'err')
    await reload()
    toast('Rendez-vous supprimé')
    onDone()
  }

  if (saved) {
    const mail = saved.status === 'prevu' ? confirmMailHref(saved, lang) : null
    return (
      <div className="done-panel">
        <div className="done-check" aria-hidden>
          <Icon name="check" size={28} />
        </div>
        <p className="done-title">{saved.client_name}</p>
        <p className="muted">
          {new Date(saved.starts_at).toLocaleDateString('fr-CA', { weekday: 'long', day: 'numeric', month: 'long' })} à {fmtTime(saved.starts_at)} ·{' '}
          {MODE[saved.mode]}
        </p>
        <div className="row-actions center">
          {mail && (
            <a className="btn ghost" href={mail}>
              <Icon name="mail" /> Courriel de confirmation
            </a>
          )}
          <button className="btn ghost" onClick={() => downloadIcs(saved)}>
            <Icon name="download" /> Ajouter à Outlook
          </button>
          <button className="btn primary" onClick={onDone}>
            Terminé
          </button>
        </div>
        {mail && (
          <p className="muted small center">
            Le courriel s'ouvre dans votre messagerie{lang === 'en' ? ', en anglais' : ''} : vous le relisez et l'envoyez vous-même.
          </p>
        )}
      </div>
    )
  }

  const mailExisting = existing && existing.status === 'prevu' ? confirmMailHref(existing, lang) : null
  return (
    <form onSubmit={submit} className="form">
      {canPickDossier && dossiers.length > 0 && (
        <Field label="Client existant (facultatif)" full>
          <select value={dossierId ?? ''} onChange={(e) => pickDossier(e.target.value)}>
            <option value="">— Nouveau contact —</option>
            {dossiers.map((d) => (
              <option key={d.id} value={d.id}>
                {d.client_name} · {d.title}
              </option>
            ))}
          </select>
        </Field>
      )}
      <Field label="Nom du client" full>
        <input value={name} onChange={(e) => setName(e.target.value)} required maxLength={160} autoComplete="off" />
      </Field>
      <Field label="Téléphone">
        <input value={phone ?? ''} onChange={(e) => setPhone(e.target.value)} inputMode="tel" maxLength={40} autoComplete="off" />
      </Field>
      <Field label="Courriel">
        <input value={email ?? ''} onChange={(e) => setEmail(e.target.value)} type="email" maxLength={200} autoComplete="off" />
      </Field>
      <Field label="Date">
        <input type="date" value={date} onChange={(e) => setDate(e.target.value)} required />
      </Field>
      <Field label="Heure">
        <select value={time} onChange={(e) => setTime(e.target.value)}>
          {times.map((t) => (
            <option key={t} value={t}>
              {t.replace(':', ' h ')}
            </option>
          ))}
        </select>
      </Field>
      <Field label="Durée">
        <select value={duration} onChange={(e) => setDuration(Number(e.target.value))}>
          {Object.entries(DURATIONS).map(([k, v]) => (
            <option key={k} value={k}>
              {v}
            </option>
          ))}
        </select>
      </Field>
      <Field label="Type">
        <div className="seg">
          {(['bureau', 'telephone', 'video'] as const).map((m) => (
            <button key={m} type="button" className={mode === m ? 'on' : ''} onClick={() => setMode(m)}>
              {MODE[m]}
            </button>
          ))}
        </div>
      </Field>
      <Field label="Sujet" full>
        <input value={topic} onChange={(e) => setTopic(e.target.value)} maxLength={200} placeholder="Ex. déclaration de revenus 2025" />
      </Field>
      <Field label="Notes internes" full>
        <textarea value={notes} onChange={(e) => setNotes(e.target.value)} rows={3} maxLength={2000} />
      </Field>
      {existing && (
        <Field label="Statut" full>
          <div className="seg">
            {(['prevu', 'fait', 'absent', 'annule'] as const).map((s) => (
              <button key={s} type="button" className={status === s ? 'on' : ''} onClick={() => setStatus(s)}>
                {APPT_STATUS[s]}
              </button>
            ))}
          </div>
        </Field>
      )}
      {(clashes.length > 0 || weekend) && (
        <div className="warn full">
          {weekend && <p><Icon name="alert" size={16} /> Cette date tombe un week-end.</p>}
          {clashes.map((a) => (
            <p key={a.id}>
              <Icon name="alert" size={16} /> Déjà un RDV à {fmtTime(a.starts_at)} avec {a.client_name}.
            </p>
          ))}
        </div>
      )}
      <div className="form-actions full">
        {existing &&
          (confirmDelete ? (
            <button type="button" className="btn danger" onClick={remove} disabled={busy}>
              Confirmer la suppression
            </button>
          ) : (
            <button type="button" className="btn ghost danger-text" onClick={() => setConfirmDelete(true)}>
              Supprimer
            </button>
          ))}
        <span className="spacer" />
        {mailExisting && (
          <a className="btn ghost" href={mailExisting}>
            <Icon name="mail" /> Confirmation
          </a>
        )}
        {existing && (
          <button type="button" className="btn ghost" onClick={() => downloadIcs(existing)}>
            <Icon name="download" /> Outlook
          </button>
        )}
        <button type="submit" className="btn primary" disabled={busy}>
          {busy ? 'Enregistrement…' : existing ? 'Enregistrer' : 'Planifier le RDV'}
        </button>
      </div>
    </form>
  )
}
