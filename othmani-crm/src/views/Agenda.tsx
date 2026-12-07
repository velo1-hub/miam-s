import { Icon } from '../components/Icon'
import { useState } from 'react'
import { useStore } from '../store'
import type { Appt } from '../types'
import { addDays, fmtTime, fromDateTime, sameDay, startOfWeek, toISODate } from '../util'
import { pendingBookings } from '../booking'
import { AppointmentForm } from '../components/AppointmentForm'
import { ApptRow } from '../components/ApptRow'
import { Empty, Sheet } from '../components/ui'

export function Agenda() {
  const { appts, leads, go } = useStore()
  const [week, setWeek] = useState(() => startOfWeek(new Date()))
  const [open, setOpen] = useState<Appt | null>(null)
  const [addOn, setAddOn] = useState<string | null>(null)
  const now = new Date()
  const end = addDays(week, 7)
  const inWeek = appts.filter((a) => {
    const d = new Date(a.starts_at)
    return d >= week && d < end
  })
  // Demandes faites avec le calendrier du site, pas encore planifiées : affichées sur leur jour, à confirmer.
  const pending = pendingBookings(leads, appts)
  const pendingOn = (day: Date) => pending.filter((p) => p.booking.req.day === toISODate(day))
  // Lundi à vendredi, plus le samedi ou le dimanche s'il s'y passe quelque chose.
  const days = Array.from({ length: 7 }, (_, i) => addDays(week, i)).filter(
    (d, i) => i < 5 || inWeek.some((a) => sameDay(new Date(a.starts_at), d)) || pendingOn(d).length > 0,
  )
  const thisWeek = sameDay(week, startOfWeek(now))
  const label = `${week.toLocaleDateString('fr-CA', { day: 'numeric', month: 'long' })} – ${addDays(week, 4).toLocaleDateString('fr-CA', { day: 'numeric', month: 'long' })}`
  const count = inWeek.filter((a) => a.status !== 'annule').length

  return (
    <div className="page">
      <header className="page-head">
        <div>
          <p className="eyebrow">{count} rendez-vous cette semaine</p>
          <h1>Rendez-vous</h1>
        </div>
        <button className="btn primary" onClick={() => setAddOn(toISODate(addDays(now, 1)))}>
          + Rendez-vous
        </button>
      </header>

      <div className="week-nav">
        <button className="icon-btn" onClick={() => setWeek(addDays(week, -7))} aria-label="Semaine précédente">
          <Icon name="chevron-left" />
        </button>
        <span className="week-label">Semaine du {label}</span>
        <button className="icon-btn" onClick={() => setWeek(addDays(week, 7))} aria-label="Semaine suivante">
          <Icon name="chevron-right" />
        </button>
        {!thisWeek && (
          <button className="btn ghost small" onClick={() => setWeek(startOfWeek(now))}>
            Aujourd'hui
          </button>
        )}
      </div>

      {pending.length > 0 && (
        <p className="rdv-banner">
          <Icon name="clock" size={16} /> {pending.length} demande{pending.length > 1 ? 's' : ''} de rendez-vous du site à confirmer. Elles apparaissent en pointillé sur leur jour : rien n'est
          réservé tant que vous n'avez pas planifié le rendez-vous.
        </p>
      )}

      <div className="days">
        {days.map((day) => {
          const list = inWeek.filter((a) => sameDay(new Date(a.starts_at), day))
          const wishes = pendingOn(day)
          const isToday = sameDay(day, now)
          const past = day < new Date(now.getFullYear(), now.getMonth(), now.getDate())
          return (
            <section key={day.toISOString()} className={`day ${isToday ? 'today' : ''} ${past ? 'past' : ''}`}>
              <div className="day-head">
                <span className="day-name">{day.toLocaleDateString('fr-CA', { weekday: 'long' })}</span>
                <span className="day-num">{day.getDate()}</span>
                {!past && (
                  <button className="link small" onClick={() => setAddOn(toISODate(day))}>
                    + Ajouter
                  </button>
                )}
              </div>
              {list.length === 0 && wishes.length === 0 ? (
                <p className="day-empty">Libre</p>
              ) : (
                <div className="list">
                  {list.map((a) => (
                    <ApptRow key={a.id} a={a} onOpen={setOpen} />
                  ))}
                  {wishes.map(({ lead, booking }) => (
                    <button key={lead.id} className="appt-row wish" onClick={() => go(`demandes/${lead.id}`)}>
                      <div className="appt-time">
                        <strong>{booking.time ? fmtTime(fromDateTime(booking.req.day, booking.time)) : '—'}</strong>
                        <span>à confirmer</span>
                      </div>
                      <div className="appt-main">
                        <span className="appt-name">{lead.name}</span>
                        <span className="appt-sub"><Icon name="clock" size={14} /> Demandé sur le site{booking.req.type ? ` · ${booking.req.type}` : ''}</span>
                      </div>
                    </button>
                  ))}
                </div>
              )}
            </section>
          )
        })}
      </div>

      {appts.length === 0 && pending.length === 0 && (
        <Empty icon="calendar" title="Aucun rendez-vous encore" text="Planifiez un RDV ici ou depuis une demande. Chaque RDV peut être ajouté à Outlook en un clic." />
      )}

      {open && (
        <Sheet title="Rendez-vous" onClose={() => setOpen(null)}>
          <AppointmentForm existing={open} onDone={() => setOpen(null)} />
        </Sheet>
      )}
      {addOn && (
        <Sheet title="Nouveau rendez-vous" onClose={() => setAddOn(null)}>
          <AppointmentForm prefill={{ date: addOn }} onDone={() => setAddOn(null)} />
        </Sheet>
      )}
    </div>
  )
}
