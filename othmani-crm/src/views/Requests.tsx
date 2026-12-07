import { Icon } from '../components/Icon'
import { useEffect, useState } from 'react'
import { supabase } from '../supabase'
import { useStore } from '../store'
import type { ApptRequest, Lead, LeadStatus } from '../types'
import { ACTIVE_LEAD, AUDIENCE, LEAD_STATUS, MODE, PART, SOURCE } from '../labels'
import { ago, fmtDateTime, fmtISODate, fmtTime, fromDateTime, overlaps } from '../util'
import { bookingWhen, leadAppt, leadBooking, leadText } from '../booking'
import { AppointmentForm, type ApptPrefill } from '../components/AppointmentForm'
import { ClientForm } from '../components/ClientForm'
import { LeadForm } from '../components/LeadForm'
import { Badge, ContactLinks, Empty, Sheet, leadTone } from '../components/ui'

export function Requests({ openId }: { openId?: string }) {
  const { leads, requests, appts, go, reload, toast } = useStore()
  const [tab, setTab] = useState<'site' | 'portail'>('site')
  const [filter, setFilter] = useState<'actives' | 'toutes'>('actives')
  const [adding, setAdding] = useState(false)
  const [placing, setPlacing] = useState<ApptRequest | null>(null)
  const opened = openId ? (leads.find((l) => l.id === openId) ?? null) : null
  const shown = filter === 'actives' ? leads.filter((l) => ACTIVE_LEAD.includes(l.status)) : leads
  const active = leads.filter((l) => ACTIVE_LEAD.includes(l.status)).length

  async function dismiss(r: ApptRequest) {
    const { error } = await supabase.from('appointment_requests').update({ status: 'annule' }).eq('id', r.id)
    if (error) return toast(error.message, 'err')
    await reload()
    toast('Demande retirée')
  }
  function prefillOf(r: ApptRequest): ApptPrefill {
    const time = r.wished_part === 'apres_midi' ? '14:00' : '10:00'
    return {
      client_name: r.dossiers?.client_name ?? '',
      client_email: r.dossiers?.client_email ?? '',
      client_phone: r.dossiers?.client_phone ?? '',
      topic: r.dossiers?.title ?? '',
      notes: r.preference,
      mode: r.mode,
      dossier_id: r.dossier_id,
      request_id: r.id,
      ...(r.wished_date ? { date: r.wished_date, time } : {}),
    }
  }

  return (
    <div className="page">
      <header className="page-head">
        <div>
          <p className="eyebrow">Site web, Clara et portail</p>
          <h1>Demandes</h1>
        </div>
        <button className="btn primary" onClick={() => setAdding(true)}>
          + Appel reçu
        </button>
      </header>

      <div className="tabs">
        <button className={tab === 'site' ? 'on' : ''} onClick={() => setTab('site')}>
          Nouveaux contacts <span className="count">{active}</span>
        </button>
        <button className={tab === 'portail' ? 'on' : ''} onClick={() => setTab('portail')}>
          RDV des clients <span className="count">{requests.length}</span>
        </button>
      </div>

      {tab === 'site' && (
        <>
          <div className="filter-row">
            <div className="seg small">
              <button className={filter === 'actives' ? 'on' : ''} onClick={() => setFilter('actives')}>
                À traiter
              </button>
              <button className={filter === 'toutes' ? 'on' : ''} onClick={() => setFilter('toutes')}>
                Toutes
              </button>
            </div>
          </div>
          {shown.length === 0 ? (
            <Empty
              icon="inbox"
              title={filter === 'actives' ? 'Aucune demande à traiter' : 'Aucune demande pour le moment'}
              text="Quand quelqu'un écrit via le site ou Clara, sa demande arrive ici automatiquement."
            />
          ) : (
            <div className="cards">
              {shown.map((l) => {
                const b = leadBooking(l)
                const planned = b ? leadAppt(l, appts) : null
                const text = leadText(l)
                return (
                  <button key={l.id} className="lead-card" onClick={() => go(`demandes/${l.id}`)}>
                    <div className="lead-top">
                      <strong>{l.name}</strong>
                      <Badge tone={leadTone[l.status]}>{LEAD_STATUS[l.status]}</Badge>
                    </div>
                    <p className="lead-topic">{l.topic || 'Demande générale'}</p>
                    {b && (
                      <p className={`rdv-chip ${planned ? 'ok' : b.past ? 'past' : ''}`}>
                        <Icon name={planned ? 'check' : 'clock'} size={14} />{' '}
                        {planned ? `RDV planifié : ${fmtDateTime(planned.starts_at)}` : `RDV demandé : ${bookingWhen(b, true)}${b.past ? ' (date passée)' : ''}`}
                      </p>
                    )}
                    {text && <p className="lead-msg">{text}</p>}
                    <div className="lead-meta">
                      <span>{SOURCE[l.source] ?? l.source}</span>
                      {l.audience && <span>{AUDIENCE[l.audience] ?? l.audience}</span>}
                      <span>{ago(l.created_at)}</span>
                    </div>
                  </button>
                )
              })}
            </div>
          )}
        </>
      )}

      {tab === 'portail' &&
        (requests.length === 0 ? (
          <Empty icon="calendar" title="Aucune demande de rendez-vous" text="Les clients qui demandent un RDV depuis leur portail apparaîtront ici." />
        ) : (
          <div className="cards">
            {requests.map((r) => (
              <div key={r.id} className="lead-card static">
                <div className="lead-top">
                  <strong>{r.dossiers?.client_name ?? 'Client'}</strong>
                  <Badge tone="amber">À confirmer</Badge>
                </div>
                <p className="lead-topic">{r.dossiers?.title}</p>
                <p className="lead-msg">
                  Souhaite : {r.wished_date ? fmtISODate(r.wished_date) : 'date libre'}
                  {r.wished_part ? `, ${PART[r.wished_part]}` : ''} · {MODE[r.mode]}
                  {r.preference ? ` — « ${r.preference} »` : ''}
                </p>
                <div className="lead-meta">
                  <span>Reçue {ago(r.created_at)}</span>
                </div>
                <div className="row-actions">
                  <button className="btn ghost" onClick={() => dismiss(r)}>
                    Retirer
                  </button>
                  <button className="btn primary" onClick={() => setPlacing(r)}>
                    Choisir l'heure
                  </button>
                </div>
              </div>
            ))}
          </div>
        ))}

      {openId && (
        <Sheet title="Demande" onClose={() => go('demandes')} wide>
          {opened ? <LeadDetail lead={opened} /> : <Empty icon="search" title="Demande introuvable" />}
        </Sheet>
      )}
      {adding && (
        <Sheet title="Appel reçu" onClose={() => setAdding(false)}>
          <LeadForm onDone={() => setAdding(false)} />
        </Sheet>
      )}
      {placing && (
        <Sheet title="Confirmer le rendez-vous" onClose={() => setPlacing(null)}>
          <AppointmentForm prefill={prefillOf(placing)} onDone={() => setPlacing(null)} />
        </Sheet>
      )}
    </div>
  )
}

function LeadDetail({ lead }: { lead: Lead }) {
  const { reload, toast, go, dossiers, appts } = useStore()
  const [view, setView] = useState<'view' | 'appt' | 'client'>('view')
  const [notes, setNotes] = useState(lead.notes)
  const [busy, setBusy] = useState(false)
  useEffect(() => setNotes(lead.notes), [lead.id, lead.notes])
  const dossier = dossiers.find((d) => d.lead_id === lead.id)
  // Demande faite avec le calendrier du site : jour, heure et format choisis par la personne.
  const booking = leadBooking(lead)
  const planned = leadAppt(lead, appts)
  const text = leadText(lead)
  const clashes =
    booking && booking.time && !planned
      ? appts.filter((a) => a.status === 'prevu' && overlaps({ starts_at: fromDateTime(booking.req.day, booking.time!).toISOString(), duration_min: 30 }, a))
      : []

  async function setStatus(status: LeadStatus) {
    const { error } = await supabase.from('leads').update({ status }).eq('id', lead.id)
    if (error) return toast(error.message, 'err')
    await reload()
  }
  async function saveNotes() {
    setBusy(true)
    const { error } = await supabase
      .from('leads')
      .update({ notes: notes.slice(0, 4000) })
      .eq('id', lead.id)
    setBusy(false)
    if (error) return toast(error.message, 'err')
    await reload()
    toast('Note enregistrée')
  }

  if (view === 'appt') {
    // Le moment demandé sur le site est proposé d'office ; s'il est passé, on laisse le prochain jour ouvrable.
    const wished = booking && !booking.past ? { date: booking.req.day, ...(booking.time ? { time: booking.time } : {}), duration_min: 30 } : {}
    return (
      <div className="detail">
        <button className="link back" onClick={() => setView('view')}>
          <Icon name="arrow-left" size={16} /> Planifier un rendez-vous
        </button>
        <AppointmentForm
          prefill={{
            client_name: lead.name,
            client_email: lead.email,
            client_phone: lead.phone,
            topic: booking?.req.type || lead.topic || '',
            lead_id: lead.id,
            lang: lead.lang,
            ...(booking?.mode ? { mode: booking.mode } : {}),
            ...wished,
          }}
          onDone={() => setView('view')}
        />
      </div>
    )
  }
  if (view === 'client') {
    return (
      <div className="detail">
        <button className="link back" onClick={() => setView('view')}>
          <Icon name="arrow-left" size={16} /> Créer le dossier client
        </button>
        <ClientForm fromLead={lead} onDone={(d) => (d ? go(`clients/${d.id}`) : setView('view'))} />
      </div>
    )
  }
  return (
    <div className="detail">
      <div className="detail-head">
        <div>
          <h3>{lead.name}</h3>
          <p className="muted">
            {SOURCE[lead.source] ?? lead.source} · {fmtDateTime(lead.created_at)}
            {lead.audience ? ` · ${AUDIENCE[lead.audience] ?? lead.audience}` : ''}
            {lead.lang === 'en' ? ' · English' : ''}
          </p>
        </div>
      </div>
      <ContactLinks email={lead.email} phone={lead.phone} />

      {booking && (
        <div className={`rdv-box ${planned ? 'ok' : booking.past ? 'past' : ''}`}>
          <span className="field-label">{lead.source === 'clara' ? 'Rendez-vous demandé à Clara' : 'Rendez-vous demandé sur le site'}</span>
          <p className="rdv-when">{bookingWhen(booking)}</p>
          <p className="muted small">
            {[booking.time ? '30 minutes' : '', booking.req.type, booking.mode ? MODE[booking.mode] : '', booking.req.docs].filter(Boolean).join(' · ')}
          </p>
          {planned ? (
            <p className="rdv-note">
              <Icon name="check" size={16} /> Rendez-vous planifié le {fmtDateTime(planned.starts_at)} ({MODE[planned.mode]}).
            </p>
          ) : booking.past ? (
            <p className="rdv-note">Cette date est passée : proposez un autre moment à cette personne.</p>
          ) : (
            <>
              {clashes.map((a) => (
                <p key={a.id} className="rdv-note warn-text">
                  <Icon name="alert" size={16} /> Déjà un RDV à {fmtTime(a.starts_at)} avec {a.client_name} : proposez une autre heure.
                </p>
              ))}
              <p className="rdv-note">Rien n'est confirmé tant que vous n'avez pas planifié le rendez-vous. Le site ne bloque pas les plages déjà prises.</p>
              <div className="row-actions start">
                <button className="btn primary" onClick={() => setView('appt')}>
                  {clashes.length ? 'Planifier à une autre heure' : 'Planifier ce RDV'}
                </button>
              </div>
            </>
          )}
        </div>
      )}

      <div className="quote">
        <p className="quote-topic">{lead.topic || 'Demande générale'}</p>
        {text ? <p>{text}</p> : <p className="muted">Aucun message.</p>}
      </div>

      {Array.isArray(lead.transcript) && lead.transcript.length > 0 && (
        <details className="talk">
          <summary>
            <Icon name="inbox" size={16} /> Conversation avec Clara ({lead.transcript.filter((m) => m.r !== 'x').length} messages)
          </summary>
          <div className="talk-list">
            {lead.transcript.map((m, i) =>
              m.r === 'x' ? (
                <p key={i} className="talk-act">
                  <Icon name="check-circle" size={15} /> {m.t}
                </p>
              ) : (
                <div key={i} className={`talk-msg ${m.r === 'u' ? 'them' : 'clara'}`}>
                  <span className="talk-who">{m.r === 'u' ? lead.name : 'Clara'}</span>
                  <p>{m.t}</p>
                </div>
              ),
            )}
          </div>
          <p className="muted small">Échange tel qu'il était au moment où Clara a enregistré la demande. Le résumé ci-dessus a été rédigé par Clara.</p>
        </details>
      )}

      <div className="block">
        <span className="field-label">Statut</span>
        <div className="seg wrap">
          {(['nouveau', 'contacte', 'rdv_a_confirmer', 'client', 'ferme'] as const).map((s) => (
            <button key={s} className={lead.status === s ? 'on' : ''} onClick={() => setStatus(s)}>
              {LEAD_STATUS[s]}
            </button>
          ))}
        </div>
      </div>

      <div className="block">
        <span className="field-label">Notes internes</span>
        <textarea value={notes} onChange={(e) => setNotes(e.target.value)} rows={3} maxLength={4000} placeholder="Ex. rappeler jeudi, a déjà un comptable…" />
        {notes !== lead.notes && (
          <div className="row-actions">
            <button className="btn ghost" onClick={saveNotes} disabled={busy}>
              {busy ? '…' : 'Enregistrer la note'}
            </button>
          </div>
        )}
      </div>

      <div className="form-actions">
        {dossier ? (
          <button className="btn ghost" onClick={() => go(`clients/${dossier.id}`)}>
            Voir le dossier client <Icon name="arrow-right" size={16} />
          </button>
        ) : (
          <button className="btn ghost" onClick={() => setView('client')}>
            Créer le client
          </button>
        )}
        <span className="spacer" />
        {!(booking && !planned && !booking.past) && (
          <button className="btn primary" onClick={() => setView('appt')}>
            Planifier un RDV
          </button>
        )}
      </div>
    </div>
  )
}
