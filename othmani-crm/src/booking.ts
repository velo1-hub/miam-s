/**
 * Demande de rendez-vous faite sur le site (calendrier, plages de 30 minutes).
 * Le jour et l'heure choisis arrivent dans le message de la demande ; ici on les relit pour
 * préremplir le rendez-vous. Rien n'est confirmé d'office : c'est le cabinet qui planifie.
 */
import type { Appt, Lead, Mode } from './types'
import { parseRdv, type RdvRequest } from './rdv'
import { ACTIVE_LEAD } from './labels'
import { OFFICE, OFFICE_PHONE, fmtTime, fromDateTime, toISODate } from './util'

export type Booking = {
  req: RdvRequest
  /** Heure demandée « HH:MM », ou rien si seul un moment de la journée a été indiqué. */
  time: string | null
  mode: Mode | null
  /** Vrai si le moment demandé est déjà passé. */
  past: boolean
}
const MODES: Record<string, Mode> = { personne: 'bureau', telephone: 'telephone', visio: 'video' }
const pad = (n: number) => String(n).padStart(2, '0')

export function leadBooking(lead: Pick<Lead, 'message'>): Booking | null {
  const req = parseRdv(lead.message)
  if (!req) return null
  const time = req.min !== null ? `${pad(Math.floor(req.min / 60))}:${pad(req.min % 60)}` : null
  const at = time ? fromDateTime(req.day, time) : fromDateTime(req.day, '23:59')
  return { req, time, mode: req.format ? MODES[req.format] : null, past: at.getTime() < Date.now() }
}
/** Texte du message sans les mentions ajoutées par le site. */
export function leadText(lead: Pick<Lead, 'message'>) {
  return parseRdv(lead.message)?.body ?? lead.message
}
/** « mardi 12 janvier à 10 h 30 », ou « mardi 12 janvier, le matin ». */
export function bookingWhen(b: Booking, short = false) {
  const [y, m, d] = b.req.day.split('-').map(Number)
  const day = new Date(y, m - 1, d).toLocaleDateString('fr-CA', short ? { weekday: 'short', day: 'numeric', month: 'short' } : { weekday: 'long', day: 'numeric', month: 'long' })
  if (b.time) return `${day} à ${fmtTime(fromDateTime(b.req.day, b.time))}`
  return b.req.part === 'matin' ? `${day}, le matin` : b.req.part === 'apres_midi' ? `${day}, l'après-midi` : day
}
/** Rendez-vous déjà planifié pour cette demande (non annulé), s'il y en a un. */
export function leadAppt(lead: Pick<Lead, 'id'>, appts: Appt[]) {
  return appts.find((a) => a.lead_id === lead.id && a.status !== 'annule') ?? null
}
/** Demandes du site qui attendent encore que le cabinet planifie le rendez-vous, la plus proche d'abord. */
export function pendingBookings(leads: Lead[], appts: Appt[]) {
  return leads
    .filter((l) => ACTIVE_LEAD.includes(l.status))
    .map((lead) => ({ lead, booking: leadBooking(lead) }))
    .filter((x): x is { lead: Lead; booking: Booking } => x.booking !== null && !x.booking.past && !leadAppt(x.lead, appts))
    .sort((a, b) => `${a.booking.req.day} ${a.booking.time ?? ''}`.localeCompare(`${b.booking.req.day} ${b.booking.time ?? ''}`))
}
/** Jour (AAAA-MM-JJ) d'une date locale : sert à placer les demandes dans la semaine. */
export const dayKey = toISODate

/**
 * Courriel de confirmation, préparé pour la messagerie du cabinet (lien mailto).
 * Rien n'est envoyé d'ici : on relit le texte, puis on l'envoie soi-même.
 */
export function confirmMailHref(a: Pick<Appt, 'starts_at' | 'duration_min' | 'mode' | 'client_name' | 'client_email' | 'client_phone'>, lang: string) {
  if (!a.client_email) return null
  const en = lang === 'en'
  const start = new Date(a.starts_at)
  const day = start.toLocaleDateString(en ? 'en-CA' : 'fr-CA', { weekday: 'long', day: 'numeric', month: 'long' })
  const time = start.toLocaleTimeString(en ? 'en-CA' : 'fr-CA', { hour: en ? 'numeric' : '2-digit', minute: '2-digit' })
  const where = en
    ? { bureau: `at our office (${OFFICE})`, telephone: `by phone: we will call you${a.client_phone ? ` at ${a.client_phone}` : ''}`, video: 'by video call: we will send you the link beforehand' }[a.mode]
    : { bureau: `à nos bureaux (${OFFICE})`, telephone: `par téléphone : nous vous appellerons${a.client_phone ? ` au ${a.client_phone}` : ''}`, video: 'en visioconférence : nous vous enverrons le lien avant la rencontre' }[a.mode]
  const subject = en ? 'Your appointment with Othmani CPA' : 'Votre rendez-vous chez Othmani CPA'
  const body = en
    ? `Hello ${a.client_name},\n\nWe are pleased to confirm your appointment on ${day} at ${time} (${a.duration_min} minutes), ${where}.\n\nIf you can no longer make it, please reply to this email or call us at ${OFFICE_PHONE}.\n\nOthmani CPA`
    : `Bonjour ${a.client_name},\n\nNous avons le plaisir de confirmer votre rendez-vous du ${day} à ${time} (${a.duration_min} minutes), ${where}.\n\nEn cas d'empêchement, répondez à ce courriel ou appelez-nous au ${OFFICE_PHONE}.\n\nOthmani CPA`
  return `mailto:${encodeURIComponent(a.client_email)}?subject=${encodeURIComponent(subject)}&body=${encodeURIComponent(body)}`
}
