import { Icon, type IconName } from './Icon'
import { useEffect, type ReactNode } from 'react'

export function Sheet({ title, onClose, children, wide }: { title: string; onClose: () => void; children: ReactNode; wide?: boolean }) {
  useEffect(() => {
    const onKey = (e: KeyboardEvent) => e.key === 'Escape' && onClose()
    document.addEventListener('keydown', onKey)
    document.body.classList.add('no-scroll')
    return () => {
      document.removeEventListener('keydown', onKey)
      document.body.classList.remove('no-scroll')
    }
  }, [onClose])
  return (
    <div className="overlay" onMouseDown={(e) => e.target === e.currentTarget && onClose()}>
      <div className={`sheet ${wide ? 'wide' : ''}`} role="dialog" aria-modal="true" aria-label={title}>
        <div className="sheet-head">
          <h2>{title}</h2>
          <button className="icon-btn" onClick={onClose} aria-label="Fermer">
            <Icon name="x" />
          </button>
        </div>
        <div className="sheet-body">{children}</div>
      </div>
    </div>
  )
}

export function Field({ label, children, hint, full }: { label: string; children: ReactNode; hint?: string; full?: boolean }) {
  return (
    <label className={`field ${full ? 'full' : ''}`}>
      <span className="field-label">{label}</span>
      {children}
      {hint && <span className="field-hint">{hint}</span>}
    </label>
  )
}

export function Badge({ children, tone = 'neutral' }: { children: ReactNode; tone?: string }) {
  return <span className={`badge tone-${tone}`}>{children}</span>
}

export function Empty({ icon, title, text, action }: { icon: IconName; title: string; text?: string; action?: ReactNode }) {
  return (
    <div className="empty">
      <div className="empty-icon" aria-hidden>
        <Icon name={icon} size={24} />
      </div>
      <p className="empty-title">{title}</p>
      {text && <p className="empty-text">{text}</p>}
      {action}
    </div>
  )
}

export function Spinner() {
  return <div className="spinner" aria-label="Chargement" />
}

export function ContactLinks({ email, phone }: { email?: string | null; phone?: string | null }) {
  if (!email && !phone) return null
  return (
    <div className="contact-links">
      {phone && (
        <a className="chip-link" href={`tel:${phone.replace(/[^\d+]/g, '')}`}>
          <Icon name="phone" size={14} /> {phone}
        </a>
      )}
      {email && (
        <a className="chip-link" href={`mailto:${email}`}>
          <Icon name="mail" size={14} /> {email}
        </a>
      )}
    </div>
  )
}

export const leadTone: Record<string, string> = { nouveau: 'accent', contacte: 'blue', rdv_a_confirmer: 'amber', client: 'green', ferme: 'neutral' }
export const dossierTone: Record<string, string> = {
  ouvert: 'blue',
  documents_attendus: 'amber',
  en_preparation: 'blue',
  en_revision: 'violet',
  a_signer: 'accent',
  transmis: 'green',
  ferme: 'neutral',
}
export const apptTone: Record<string, string> = { prevu: 'blue', fait: 'green', annule: 'neutral', absent: 'red' }
