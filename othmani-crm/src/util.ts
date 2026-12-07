import type { Appt } from './types'
import { MODE } from './labels'

const LOCALE = 'fr-CA'
/** Adresse du cabinet, pour les rendez-vous au bureau. */
export const OFFICE = 'Othmani CPA, 8065, boul. Viau, suite 204, Saint-Léonard (QC) H1R 2T2'
/** Adresse du site public : la page de suivi du client s'y trouve. À remplacer par https://othmanicpa.com quand le domaine pointera vers le nouveau site. */
export const SITE = 'https://othmani-cpa.vercel.app'
export const OFFICE_PHONE = '514 448-0924'

export function fmtDayLong(d: Date | string) {
  return new Date(d).toLocaleDateString(LOCALE, { weekday: 'long', day: 'numeric', month: 'long' })
}
export function fmtDateShort(d: Date | string) {
  return new Date(d).toLocaleDateString(LOCALE, { day: 'numeric', month: 'short', year: 'numeric' })
}
export function fmtTime(d: Date | string) {
  return new Date(d).toLocaleTimeString(LOCALE, { hour: '2-digit', minute: '2-digit' })
}
export function fmtDateTime(d: Date | string) {
  return `${fmtDateShort(d)}, ${fmtTime(d)}`
}
/** « 12 janvier 2027 » pour une date AAAA-MM-JJ. */
export function fmtISODate(iso: string) {
  const [y, m, d] = iso.split('-').map(Number)
  return new Date(y, m - 1, d).toLocaleDateString(LOCALE, { day: 'numeric', month: 'long', year: 'numeric' })
}
export function ago(d: string) {
  const min = (Date.now() - new Date(d).getTime()) / 60000
  if (min < 1) return "à l'instant"
  if (min < 60) return `il y a ${Math.round(min)} min`
  if (min < 60 * 24) return `il y a ${Math.round(min / 60)} h`
  const days = Math.round(min / 1440)
  return days === 1 ? 'hier' : `il y a ${days} jours`
}
export function startOfDay(d: Date) {
  const x = new Date(d)
  x.setHours(0, 0, 0, 0)
  return x
}
export function addDays(d: Date, n: number) {
  const x = new Date(d)
  x.setDate(x.getDate() + n)
  return x
}
/** Lundi de la semaine. */
export function startOfWeek(d: Date) {
  const x = startOfDay(d)
  const back = (x.getDay() + 6) % 7
  return addDays(x, -back)
}
export function sameDay(a: Date, b: Date) {
  return a.getFullYear() === b.getFullYear() && a.getMonth() === b.getMonth() && a.getDate() === b.getDate()
}
const pad = (n: number) => String(n).padStart(2, '0')
export function toISODate(d: Date) {
  return `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}`
}
export function toHHMM(d: Date) {
  return `${pad(d.getHours())}:${pad(d.getMinutes())}`
}
export function fromDateTime(date: string, time: string) {
  const [y, m, d] = date.split('-').map(Number)
  const [h, min] = time.split(':').map(Number)
  return new Date(y, m - 1, d, h, min, 0, 0)
}
/** Nombre de jours d'ici une date AAAA-MM-JJ (négatif si elle est passée). */
export function daysUntil(iso: string) {
  const [y, m, d] = iso.split('-').map(Number)
  const day = new Date(y, m - 1, d)
  return Math.round((day.getTime() - startOfDay(new Date()).getTime()) / 86400000)
}
/** Heures proposées : de 7 h à 20 h 45, par quart d'heure. */
export const TIMES = (() => {
  const list: string[] = []
  for (let h = 7; h <= 20; h++) for (const m of [0, 15, 30, 45]) list.push(`${pad(h)}:${pad(m)}`)
  return list
})()
export function overlaps(a: Pick<Appt, 'starts_at' | 'duration_min'>, b: Pick<Appt, 'starts_at' | 'duration_min'>) {
  const a0 = new Date(a.starts_at).getTime()
  const a1 = a0 + a.duration_min * 60000
  const b0 = new Date(b.starts_at).getTime()
  const b1 = b0 + b.duration_min * 60000
  return a0 < b1 && b0 < a1
}

function icsStamp(d: Date) {
  return d
    .toISOString()
    .replace(/[-:]/g, '')
    .replace(/\.\d{3}/, '')
}
function icsText(s: string) {
  return s.replace(/\\/g, '\\\\').replace(/;/g, '\;').replace(/,/g, '\\,').replace(/\r?\n/g, '\\n')
}
/** Télécharge le rendez-vous en fichier .ics (Outlook, Apple, Google). */
export function downloadIcs(a: Appt) {
  const start = new Date(a.starts_at)
  const end = new Date(start.getTime() + a.duration_min * 60000)
  const desc = [MODE[a.mode], a.topic, a.client_phone ? `Tél. ${a.client_phone}` : '', a.client_email ?? ''].filter(Boolean).join(' · ')
  const lines = [
    'BEGIN:VCALENDAR',
    'VERSION:2.0',
    'PRODID:-//Veloria Labs//Pilote Fiscal//FR',
    'CALSCALE:GREGORIAN',
    'METHOD:PUBLISH',
    'BEGIN:VEVENT',
    `UID:${a.id}@pilotefiscal`,
    `DTSTAMP:${icsStamp(new Date())}`,
    `DTSTART:${icsStamp(start)}`,
    `DTEND:${icsStamp(end)}`,
    `SUMMARY:${icsText(`RDV – ${a.client_name}`)}`,
    `DESCRIPTION:${icsText(desc)}`,
    `LOCATION:${icsText(a.mode === 'bureau' ? OFFICE : MODE[a.mode])}`,
    'BEGIN:VALARM',
    'TRIGGER:-PT30M',
    'ACTION:DISPLAY',
    'DESCRIPTION:Rappel',
    'END:VALARM',
    'END:VEVENT',
    'END:VCALENDAR',
  ]
  const blob = new Blob([lines.join('\r\n')], { type: 'text/calendar;charset=utf-8' })
  const url = URL.createObjectURL(blob)
  const link = document.createElement('a')
  link.href = url
  link.download = `rdv-${a.client_name.replace(/[^\p{L}\p{N}]+/gu, '-').toLowerCase()}.ics`
  document.body.appendChild(link)
  link.click()
  link.remove()
  setTimeout(() => URL.revokeObjectURL(url), 2000)
}
export function cleanEmail(s: string) {
  const v = s.trim().toLowerCase()
  return v || null
}
export function isEmail(s: string) {
  return /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(s.trim())
}
/** Minuscules sans accents, pour la recherche. */
export function fold(s: string) {
  return s
    .toLowerCase()
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
}
