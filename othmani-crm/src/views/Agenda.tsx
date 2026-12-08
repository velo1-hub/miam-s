import { Icon } from '../components/Icon'
import { useState } from 'react'
import { useStore } from '../store'
import type { Appt } from '../types'
import { addDays, fmtDayLong, fmtTime, fromDateTime, sameDay, startOfDay, startOfWeek, toHHMM, toISODate } from '../util'
import { pendingBookings } from '../booking'
import { AppointmentForm } from '../components/AppointmentForm'
import { ApptRow } from '../components/ApptRow'
import { Empty, Sheet } from '../components/ui'

const DOW = ['lun.', 'mar.', 'mer.', 'jeu.', 'ven.', 'sam.', 'dim.']
const startOfMonth = (d: Date) => new Date(d.getFullYear(), d.getMonth(), 1)
const MAX_MARKS = 3
/** « 9 h », « 10 h 30 » : court, pour tenir dans une case du calendrier. */
const shortTime = (hhmm: string) => (hhmm ? `${Number(hhmm.slice(0, 2))} h${hhmm.slice(3) === '00' ? '' : ` ${hhmm.slice(3)}`}` : '')

export function Agenda() {
  const { appts, leads, go } = useStore()
  const now = new Date()
  const today = startOfDay(now)
  const [month, setMonth] = useState(() => startOfMonth(new Date()))
  const [sel, setSel] = useState(() => startOfDay(new Date()))
  const [open, setOpen] = useState<Appt | null>(null)
  const [addOn, setAddOn] = useState<string | null>(null)

  // Demandes faites sur le site ou auprès de Clara, pas encore planifiées : affichées sur leur jour, à confirmer.
  const pending = pendingBookings(leads, appts)
  const byDay = new Map<string, { list: Appt[]; wishes: typeof pending }>()
  const slot = (key: string) => {
    let x = byDay.get(key)
    if (!x) byDay.set(key, (x = { list: [], wishes: [] }))
    return x
  }
  for (const a of [...appts].sort((x, y) => x.starts_at.localeCompare(y.starts_at))) slot(toISODate(new Date(a.starts_at))).list.push(a)
  for (const p of pending) slot(p.booking.req.day).wishes.push(p)

  // Semaines complètes, du lundi au dimanche, qui couvrent le mois affiché.
  const first = startOfWeek(month)
  const last = new Date(month.getFullYear(), month.getMonth() + 1, 0)
  const cells: Date[] = []
  for (let d = first; d <= last || cells.length % 7 !== 0; d = addDays(d, 1)) cells.push(d)

  const show = (d: Date) => {
    setSel(startOfDay(d))
    if (d.getMonth() !== month.getMonth() || d.getFullYear() !== month.getFullYear()) setMonth(startOfMonth(d))
  }
  const move = (n: number) => {
    const m = new Date(month.getFullYear(), month.getMonth() + n, 1)
    setMonth(m)
    setSel(m.getMonth() === today.getMonth() && m.getFullYear() === today.getFullYear() ? today : m)
  }
  const monthName = month.toLocaleDateString('fr-CA', { month: 'long' })
  const count = appts.filter((a) => {
    const d = new Date(a.starts_at)
    return a.status !== 'annule' && d.getMonth() === month.getMonth() && d.getFullYear() === month.getFullYear()
  }).length
  const selKey = toISODate(sel)
  const day = byDay.get(selKey) ?? { list: [], wishes: [] }
  const selPast = sel < today
  const onToday = sameDay(sel, today) && sameDay(month, startOfMonth(today))

  return (
    <div className="page">
      <header className="page-head">
        <div>
          <p className="eyebrow">
            {count} rendez-vous en {monthName}
          </p>
          <h1>Rendez-vous</h1>
        </div>
        <button className="btn primary" onClick={() => setAddOn(toISODate(selPast ? addDays(now, 1) : sel))}>
          + Rendez-vous
        </button>
      </header>

      {pending.length > 0 && (
        <p className="rdv-banner">
          <Icon name="clock" size={16} /> {pending.length} demande{pending.length > 1 ? 's' : ''} de rendez-vous à confirmer. Elles apparaissent en pointillé sur leur jour : rien n'est réservé
          tant que vous n'avez pas planifié le rendez-vous.
        </p>
      )}

      <div className="cal-wrap">
        <section className="cal" aria-label="Calendrier">
          <div className="cal-nav">
            <span className="cal-title">
              {monthName} {month.getFullYear()}
            </span>
            {!onToday && (
              <button className="btn ghost small" onClick={() => show(today)}>
                Aujourd'hui
              </button>
            )}
            <button className="icon-btn" onClick={() => move(-1)} aria-label="Mois précédent">
              <Icon name="chevron-left" />
            </button>
            <button className="icon-btn" onClick={() => move(1)} aria-label="Mois suivant">
              <Icon name="chevron-right" />
            </button>
          </div>
          <div className="cal-grid">
            {DOW.map((d, i) => (
              <span key={d} className={`cal-dow ${i > 4 ? 'we' : ''}`}>
                {d}
              </span>
            ))}
            {cells.map((d, i) => {
              const key = toISODate(d)
              const x = byDay.get(key)
              const all = [
                ...(x?.list ?? []).map((a) => ({ id: a.id, at: toHHMM(new Date(a.starts_at)), name: a.client_name, cls: a.status !== 'prevu' ? 'dim' : '' })),
                ...(x?.wishes ?? []).map(({ lead, booking }) => ({ id: lead.id, at: booking.time ?? '', name: lead.name, cls: 'wish' })),
              ].sort((m, o) => m.at.localeCompare(o.at))
              // Une demande à confirmer reste toujours visible, même un jour chargé.
              const marks = all.slice(0, MAX_MARKS)
              const hidden = all.slice(MAX_MARKS).find((m) => m.cls === 'wish')
              if (hidden && !marks.some((m) => m.cls === 'wish')) marks[MAX_MARKS - 1] = hidden
              const out = d.getMonth() !== month.getMonth()
              const n = (x?.list.length ?? 0) + (x?.wishes.length ?? 0)
              return (
                <button
                  key={key}
                  className={`cal-cell ${out ? 'out' : ''} ${i % 7 > 4 ? 'we' : ''} ${sameDay(d, today) ? 'today' : ''} ${key === selKey ? 'sel' : ''} ${d < today ? 'past' : ''}`}
                  onClick={() => show(d)}
                  aria-pressed={key === selKey}
                  aria-label={`${fmtDayLong(d)}${n ? `, ${x!.list.length} rendez-vous${x!.wishes.length ? `, ${x!.wishes.length} à confirmer` : ''}` : ''}`}
                >
                  <span className="cal-num">{d.getDate()}</span>
                  <span className="cal-marks">
                    {marks.map((m) => (
                      <span key={m.id} className={`cal-ev ${m.cls}`}>
                        <b>{shortTime(m.at)}</b> {m.name}
                      </span>
                    ))}
                    {all.length > MAX_MARKS && <span className="cal-more">+{all.length - MAX_MARKS}</span>}
                  </span>
                </button>
              )
            })}
          </div>
          <p className="cal-legend">
            <span className="cal-ev" /> Rendez-vous planifié <span className="cal-ev wish" /> Demande à confirmer
          </p>
        </section>

        <section className={`day ${sameDay(sel, today) ? 'today' : ''}`}>
          <div className="day-head">
            <span className="day-name">{sel.toLocaleDateString('fr-CA', { weekday: 'long' })}</span>
            <span className="day-num">{sel.toLocaleDateString('fr-CA', { day: 'numeric', month: 'long' })}</span>
            {!selPast && (
              <button className="link small" onClick={() => setAddOn(selKey)}>
                + Ajouter
              </button>
            )}
          </div>
          {day.list.length === 0 && day.wishes.length === 0 ? (
            <p className="day-empty">{selPast ? 'Aucun rendez-vous' : 'Libre'}</p>
          ) : (
            <div className="list">
              {[
                ...day.list.map((a) => ({ at: toHHMM(new Date(a.starts_at)), a, w: null })),
                ...day.wishes.map((w) => ({ at: w.booking.time ?? '', a: null, w })),
              ]
                .sort((m, o) => m.at.localeCompare(o.at))
                .map(({ a, w }) =>
                  a ? (
                    <ApptRow key={a.id} a={a} onOpen={setOpen} />
                  ) : (
                    <button key={w.lead.id} className="appt-row wish" onClick={() => go(`demandes/${w.lead.id}`)}>
                      <div className="appt-time">
                        <strong>{w.booking.time ? fmtTime(fromDateTime(w.booking.req.day, w.booking.time)) : '—'}</strong>
                        <span>à confirmer</span>
                      </div>
                      <div className="appt-main">
                        <span className="appt-name">{w.lead.name}</span>
                        <span className="appt-sub">
                          <Icon name="clock" size={14} /> {w.lead.source === 'clara' ? 'Demandé à Clara' : 'Demandé sur le site'}
                          {w.booking.req.type ? ` · ${w.booking.req.type}` : ''}
                        </span>
                      </div>
                    </button>
                  ),
                )}
            </div>
          )}
        </section>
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
