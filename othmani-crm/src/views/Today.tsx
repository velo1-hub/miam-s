import { Icon } from '../components/Icon'
import { useState } from 'react'
import { useStore } from '../store'
import type { Appt } from '../types'
import { DONE_DOSSIER, LEAD_STATUS } from '../labels'
import { ago, daysUntil, fmtDayLong, fmtISODate, sameDay } from '../util'
import { bookingWhen, leadAppt, leadBooking } from '../booking'
import { AppointmentForm } from '../components/AppointmentForm'
import { ApptRow } from '../components/ApptRow'
import { Badge, Empty, Sheet, leadTone } from '../components/ui'

export function Today() {
  const { staff, leads, requests, appts, dossiers, go } = useStore()
  const [open, setOpen] = useState<Appt | null>(null)
  const [adding, setAdding] = useState(false)
  const now = new Date()
  const hour = now.getHours()
  const hello = hour < 12 ? 'Bonjour' : hour < 18 ? 'Bon après-midi' : 'Bonsoir'
  const firstName = staff.name.split(' ')[0]
  const today = appts.filter((a) => sameDay(new Date(a.starts_at), now) && a.status !== 'annule')
  const fresh = leads.filter((l) => l.status === 'nouveau' || l.status === 'rdv_a_confirmer')
  const todo = fresh.length + requests.length
  const due = dossiers
    .filter((d) => d.due_date && !DONE_DOSSIER.includes(d.status) && daysUntil(d.due_date) <= 14)
    .sort((a, b) => (a.due_date ?? '').localeCompare(b.due_date ?? ''))
  const upcoming = appts.filter((a) => new Date(a.starts_at) > now && !sameDay(new Date(a.starts_at), now) && a.status === 'prevu').slice(0, 5)

  return (
    <div className="page">
      <header className="page-head">
        <div>
          <p className="eyebrow">{fmtDayLong(now)}</p>
          <h1>
            {hello}, {firstName}
          </h1>
        </div>
        <button className="btn primary" onClick={() => setAdding(true)}>
          + Rendez-vous
        </button>
      </header>

      <div className="stats">
        <button className={`stat ${todo ? 'hot' : ''}`} onClick={() => go('demandes')}>
          <span className="stat-num">{todo}</span>
          <span className="stat-label">demande{todo > 1 ? 's' : ''} à traiter</span>
        </button>
        <button className="stat" onClick={() => go('rdv')}>
          <span className="stat-num">{today.length}</span>
          <span className="stat-label">RDV aujourd'hui</span>
        </button>
        <button className={`stat ${due.length ? 'warm' : ''}`} onClick={() => go('clients')}>
          <span className="stat-num">{due.length}</span>
          <span className="stat-label">échéance{due.length > 1 ? 's' : ''} sous 14 jours</span>
        </button>
      </div>

      <section className="card">
        <h3 className="card-title">Aujourd'hui</h3>
        {today.length === 0 ? (
          <Empty icon="calendar" title="Aucun rendez-vous aujourd'hui" />
        ) : (
          <div className="list">
            {today.map((a) => (
              <ApptRow key={a.id} a={a} onOpen={setOpen} />
            ))}
          </div>
        )}
      </section>

      <div className="two-col">
        <section className="card">
          <div className="card-title-row">
            <h3 className="card-title">À traiter</h3>
            {todo > 0 && (
              <button className="link" onClick={() => go('demandes')}>
                Tout voir <Icon name="arrow-right" size={16} />
              </button>
            )}
          </div>
          {todo === 0 ? (
            <Empty icon="check-circle" title="Tout est à jour" text="Les demandes du site et de Clara apparaîtront ici." />
          ) : (
            <div className="list">
              {requests.slice(0, 3).map((r) => (
                <button key={r.id} className="mini-row" onClick={() => go('demandes')}>
                  <span className="mini-main">
                    <strong>{r.dossiers?.client_name ?? 'Client'}</strong>
                    <span>Demande un rendez-vous · {ago(r.created_at)}</span>
                  </span>
                  <Badge tone="amber">Portail</Badge>
                </button>
              ))}
              {fresh.slice(0, 5).map((l) => {
                // Demande faite avec le calendrier du site : on montre le moment choisi tant que le RDV n'est pas planifié.
                const b = leadBooking(l)
                const wants = b && !b.past && !leadAppt(l, appts)
                return (
                  <button key={l.id} className="mini-row" onClick={() => go(`demandes/${l.id}`)}>
                    <span className="mini-main">
                      <strong>{l.name}</strong>
                      <span>{wants ? `RDV demandé : ${bookingWhen(b, true)}` : `${l.topic || 'Nouvelle demande'} · ${ago(l.created_at)}`}</span>
                    </span>
                    {wants ? <Badge tone="amber">RDV à confirmer</Badge> : <Badge tone={leadTone[l.status]}>{LEAD_STATUS[l.status]}</Badge>}
                  </button>
                )
              })}
            </div>
          )}
        </section>

        <section className="card">
          <h3 className="card-title">Prochains rendez-vous</h3>
          {upcoming.length === 0 ? (
            <Empty icon="calendar" title="Rien de prévu pour l'instant" />
          ) : (
            <div className="list">
              {upcoming.map((a) => (
                <ApptRow key={a.id} a={a} onOpen={setOpen} showDate />
              ))}
            </div>
          )}
        </section>
      </div>

      {due.length > 0 && (
        <section className="card">
          <h3 className="card-title">Échéances proches</h3>
          <div className="list">
            {due.map((d) => {
              const n = daysUntil(d.due_date!)
              return (
                <button key={d.id} className="mini-row" onClick={() => go(`clients/${d.id}`)}>
                  <span className="mini-main">
                    <strong>{d.client_name}</strong>
                    <span>
                      {d.title} · {fmtISODate(d.due_date!)}
                    </span>
                  </span>
                  <Badge tone={n < 0 ? 'red' : n <= 3 ? 'amber' : 'neutral'}>{n < 0 ? `En retard (${-n} j)` : n === 0 ? "Aujourd'hui" : `Dans ${n} j`}</Badge>
                </button>
              )
            })}
          </div>
        </section>
      )}

      {open && (
        <Sheet title="Rendez-vous" onClose={() => setOpen(null)}>
          <AppointmentForm existing={open} onDone={() => setOpen(null)} />
        </Sheet>
      )}
      {adding && (
        <Sheet title="Nouveau rendez-vous" onClose={() => setAdding(false)}>
          <AppointmentForm onDone={() => setAdding(false)} />
        </Sheet>
      )}
    </div>
  )
}
