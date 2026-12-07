import { Icon, type IconName } from './Icon'
import type { Appt } from '../types'
import { APPT_STATUS, MODE } from '../labels'
import { Badge, apptTone } from './ui'
import { fmtTime } from '../util'

const MODE_ICON: Record<string, IconName> = { bureau: 'building', telephone: 'phone', video: 'video' }

export function ApptRow({ a, onOpen, showDate }: { a: Appt; onOpen: (a: Appt) => void; showDate?: boolean }) {
  const start = new Date(a.starts_at)
  const end = new Date(start.getTime() + a.duration_min * 60000)
  return (
    <button className={`appt-row ${a.status !== 'prevu' ? 'dim' : ''}`} onClick={() => onOpen(a)}>
      <div className="appt-time">
        {showDate && <span className="appt-date">{start.toLocaleDateString('fr-CA', { day: 'numeric', month: 'short' })}</span>}
        <strong>{fmtTime(start)}</strong>
        <span>{fmtTime(end)}</span>
      </div>
      <div className="appt-main">
        <span className="appt-name">{a.client_name}</span>
        <span className="appt-sub">
          <Icon name={MODE_ICON[a.mode] ?? 'calendar'} size={14} /> {MODE[a.mode]}
          {a.topic ? ` · ${a.topic}` : ''}
        </span>
      </div>
      {a.status !== 'prevu' && <Badge tone={apptTone[a.status]}>{APPT_STATUS[a.status]}</Badge>}
    </button>
  )
}
