import { Icon } from '../components/Icon'
import { useCallback, useEffect, useState, type FormEvent } from 'react'
import { supabase } from '../supabase'
import { useStore } from '../store'
import type { Appt, DossierNote, DossierStatus } from '../types'
import { DOSSIER_STATUS, KIND } from '../labels'
import { fmtDateTime, fmtISODate } from '../util'
import { AppointmentForm } from '../components/AppointmentForm'
import { ApptRow } from '../components/ApptRow'
import { ClientForm } from '../components/ClientForm'
import { DossierFiles } from '../components/DossierFiles'
import { Badge, ContactLinks, Empty, Sheet, dossierTone } from '../components/ui'

const STEPS: DossierStatus[] = ['ouvert', 'documents_attendus', 'en_preparation', 'en_revision', 'a_signer', 'transmis', 'ferme']

export function ClientDetail({ id }: { id: string }) {
  const { dossiers, appts, staff, go, reload, toast, loading } = useStore()
  const found = dossiers.find((d) => d.id === id)
  const [editing, setEditing] = useState(false)
  const [copying, setCopying] = useState(false)
  const [booking, setBooking] = useState(false)
  const [open, setOpen] = useState<Appt | null>(null)
  const [notes, setNotes] = useState<DossierNote[]>([])
  const [note, setNote] = useState('')
  const [busy, setBusy] = useState(false)

  const loadNotes = useCallback(async () => {
    const { data, error } = await supabase.from('dossier_notes').select('*').eq('dossier_id', id).order('created_at', { ascending: false })
    if (!error) setNotes((data ?? []) as DossierNote[])
  }, [id])
  useEffect(() => {
    void loadNotes()
  }, [loadNotes])

  if (!found) {
    return (
      <div className="page">
        <button className="link back" onClick={() => go('clients')}>
          <Icon name="arrow-left" size={16} /> Clients
        </button>
        {loading ? null : <Empty icon="search" title="Dossier introuvable" />}
      </div>
    )
  }
  const d = found
  const mine = appts.filter((a) => a.dossier_id === d.id || (!a.dossier_id && a.client_email && a.client_email === d.client_email))
  const now = new Date()
  const upcoming = mine.filter((a) => new Date(a.starts_at) >= now && a.status === 'prevu')
  const past = mine.filter((a) => !(new Date(a.starts_at) >= now && a.status === 'prevu')).reverse()
  const others = dossiers.filter((x) => x.client_email === d.client_email && x.id !== d.id)

  async function setStatus(status: DossierStatus) {
    const { error } = await supabase.from('dossiers').update({ status }).eq('id', d.id)
    if (error) return toast(error.message, 'err')
    await reload()
    toast(`Étape : ${DOSSIER_STATUS[status]}`)
  }
  async function addNote(e: FormEvent) {
    e.preventDefault()
    const body = note.trim()
    if (!body) return
    setBusy(true)
    const { error } = await supabase.from('dossier_notes').insert({ dossier_id: d.id, body: body.slice(0, 4000), author: staff.name })
    setBusy(false)
    if (error) return toast(error.message, 'err')
    setNote('')
    void loadNotes()
  }

  return (
    <div className="page">
      <button className="link back" onClick={() => go('clients')}>
        <Icon name="arrow-left" size={16} /> Clients
      </button>
      <header className="client-head card">
        <span className="avatar lg" aria-hidden>
          {d.client_name.trim().charAt(0).toUpperCase()}
        </span>
        <div className="client-id">
          <h1>{d.client_name}</h1>
          <p className="muted">
            {d.title} · {KIND[d.kind] ?? d.kind}
          </p>
          <ContactLinks email={d.client_email} phone={d.client_phone} />
        </div>
        <div className="client-actions">
          <button className="btn ghost" onClick={() => setEditing(true)}>
            Modifier
          </button>
          <button className="btn primary" onClick={() => setBooking(true)}>
            Planifier un RDV
          </button>
        </div>
      </header>

      <section className="card">
        <h3 className="card-title">Étape du dossier</h3>
        <div className="steps">
          {STEPS.map((s, i) => {
            const at = STEPS.indexOf(d.status)
            return (
              <button key={s} className={`step ${i < at ? 'done' : ''} ${i === at ? 'current' : ''}`} onClick={() => s !== d.status && setStatus(s)}>
                <span className="step-dot">{i < at ? <Icon name="check" size={15} /> : i + 1}</span>
                <span className="step-label">{DOSSIER_STATUS[s]}</span>
              </button>
            )
          })}
        </div>
        <div className="facts">
          <div>
            <span className="field-label">Prochaine étape</span>
            <p>{d.next_step || '—'}</p>
          </div>
          <div>
            <span className="field-label">Échéance</span>
            <p>{d.due_date ? fmtISODate(d.due_date) : '—'}</p>
          </div>
          <div>
            <span className="field-label">Année</span>
            <p>{d.tax_year ?? '—'}</p>
          </div>
          <div>
            <span className="field-label">Client depuis</span>
            <p>{fmtISODate(d.created_at.slice(0, 10))}</p>
          </div>
        </div>
      </section>

      <DossierFiles d={d} />

      <div className="two-col">
        <section className="card">
          <h3 className="card-title">Rendez-vous</h3>
          {mine.length === 0 ? (
            <Empty icon="calendar" title="Aucun rendez-vous" />
          ) : (
            <div className="list">
              {upcoming.map((a) => (
                <ApptRow key={a.id} a={a} onOpen={setOpen} showDate />
              ))}
              {past.length > 0 && <p className="list-sep">Passés</p>}
              {past.map((a) => (
                <ApptRow key={a.id} a={a} onOpen={setOpen} showDate />
              ))}
            </div>
          )}
        </section>

        <section className="card">
          <h3 className="card-title">Notes</h3>
          <form onSubmit={addNote} className="note-form">
            <textarea value={note} onChange={(e) => setNote(e.target.value)} rows={2} maxLength={4000} placeholder="Ajouter une note (visible seulement par le cabinet)" />
            <button className="btn primary" disabled={busy || !note.trim()}>
              Ajouter
            </button>
          </form>
          {notes.length === 0 ? (
            <p className="muted small">Aucune note.</p>
          ) : (
            <ul className="notes">
              {notes.map((n) => (
                <li key={n.id}>
                  <p>{n.body}</p>
                  <span className="muted small">
                    {n.author || 'Cabinet'} · {fmtDateTime(n.created_at)}
                  </span>
                </li>
              ))}
            </ul>
          )}
        </section>
      </div>

      <section className="card">
        <div className="card-title-row">
          <h3 className="card-title">Autres dossiers de ce client</h3>
          <button className="link" onClick={() => setCopying(true)}>
            + Nouveau dossier
          </button>
        </div>
        {others.length === 0 ? (
          <p className="muted small">Aucun autre dossier.</p>
        ) : (
          <div className="list">
            {others.map((o) => (
              <button key={o.id} className="mini-row" onClick={() => go(`clients/${o.id}`)}>
                <span className="mini-main">
                  <strong>{o.title}</strong>
                  <span>{KIND[o.kind] ?? o.kind}</span>
                </span>
                <Badge tone={dossierTone[o.status]}>{DOSSIER_STATUS[o.status]}</Badge>
              </button>
            ))}
          </div>
        )}
      </section>

      {editing && (
        <Sheet title="Modifier le client" onClose={() => setEditing(false)}>
          <ClientForm existing={d} onDone={() => setEditing(false)} />
        </Sheet>
      )}
      {copying && (
        <Sheet title="Nouveau dossier" onClose={() => setCopying(false)}>
          <ClientForm
            copyFrom={d}
            onDone={(n) => {
              setCopying(false)
              if (n) go(`clients/${n.id}`)
            }}
          />
        </Sheet>
      )}
      {booking && (
        <Sheet title="Nouveau rendez-vous" onClose={() => setBooking(false)}>
          <AppointmentForm
            prefill={{ client_name: d.client_name, client_email: d.client_email, client_phone: d.client_phone, topic: d.title, dossier_id: d.id }}
            onDone={() => setBooking(false)}
          />
        </Sheet>
      )}
      {open && (
        <Sheet title="Rendez-vous" onClose={() => setOpen(null)}>
          <AppointmentForm existing={open} onDone={() => setOpen(null)} />
        </Sheet>
      )}
    </div>
  )
}
