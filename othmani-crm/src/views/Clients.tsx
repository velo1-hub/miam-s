import { useMemo, useState } from 'react'
import { useStore } from '../store'
import { DONE_DOSSIER, DOSSIER_STATUS, KIND } from '../labels'
import { daysUntil, fmtISODate, fold } from '../util'
import { ClientForm } from '../components/ClientForm'
import { Badge, Empty, Sheet, dossierTone } from '../components/ui'

export function Clients() {
  const { dossiers, go } = useStore()
  const [q, setQ] = useState('')
  const [scope, setScope] = useState<'cours' | 'tous'>('cours')
  const [adding, setAdding] = useState(false)
  const shown = useMemo(() => {
    const n = fold(q.trim())
    return dossiers
      .filter((d) => scope === 'tous' || !DONE_DOSSIER.includes(d.status))
      .filter((d) => !n || fold(`${d.client_name} ${d.client_email} ${d.client_phone ?? ''} ${d.title}`).includes(n))
  }, [dossiers, q, scope])
  const clients = new Set(dossiers.map((d) => d.client_email)).size

  return (
    <div className="page">
      <header className="page-head">
        <div>
          <p className="eyebrow">
            {clients} client{clients > 1 ? 's' : ''} · {dossiers.length} dossier{dossiers.length > 1 ? 's' : ''}
          </p>
          <h1>Clients</h1>
        </div>
        <button className="btn primary" onClick={() => setAdding(true)}>
          + Client
        </button>
      </header>

      <div className="filter-row">
        <input className="search" value={q} onChange={(e) => setQ(e.target.value)} placeholder="Rechercher un nom, un courriel, un téléphone…" type="search" />
        <div className="seg small">
          <button className={scope === 'cours' ? 'on' : ''} onClick={() => setScope('cours')}>
            En cours
          </button>
          <button className={scope === 'tous' ? 'on' : ''} onClick={() => setScope('tous')}>
            Tous
          </button>
        </div>
      </div>

      {shown.length === 0 ? (
        dossiers.length === 0 ? (
          <Empty
            icon="users"
            title="Aucun client pour l'instant"
            text="Ajoutez votre premier client, ou transformez une demande du site en client en un clic."
            action={
              <button className="btn primary" onClick={() => setAdding(true)}>
                + Ajouter un client
              </button>
            }
          />
        ) : (
          <Empty icon="search" title="Aucun résultat" />
        )
      ) : (
        <div className="table">
          {shown.map((d) => {
            const n = d.due_date ? daysUntil(d.due_date) : null
            return (
              <button key={d.id} className="t-row" onClick={() => go(`clients/${d.id}`)}>
                <span className="avatar" aria-hidden>
                  {d.client_name.trim().charAt(0).toUpperCase()}
                </span>
                <span className="t-main">
                  <strong>{d.client_name}</strong>
                  <span>
                    {d.title} · {KIND[d.kind] ?? d.kind}
                  </span>
                </span>
                <span className="t-side">
                  <Badge tone={dossierTone[d.status]}>{DOSSIER_STATUS[d.status] ?? d.status}</Badge>
                  {d.due_date && !DONE_DOSSIER.includes(d.status) && (
                    <span className={`due ${n !== null && n < 0 ? 'late' : n !== null && n <= 7 ? 'soon' : ''}`}>{fmtISODate(d.due_date)}</span>
                  )}
                </span>
              </button>
            )
          })}
        </div>
      )}

      {adding && (
        <Sheet title="Nouveau client" onClose={() => setAdding(false)}>
          <ClientForm onDone={(d) => (d ? go(`clients/${d.id}`) : setAdding(false))} />
        </Sheet>
      )}
    </div>
  )
}
