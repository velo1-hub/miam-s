import { createContext, useCallback, useContext, useEffect, useRef, useState, type ReactNode } from 'react'
import { supabase } from './supabase'
import type { Appt, ApptRequest, Dossier, Lead, Staff } from './types'
import { addDays, startOfDay } from './util'

type Toast = { id: number; msg: string; kind: 'ok' | 'err' }
type Store = {
  staff: Staff
  leads: Lead[]
  requests: ApptRequest[]
  appts: Appt[]
  dossiers: Dossier[]
  loading: boolean
  loadError: string | null
  reload: () => Promise<void>
  toast: (msg: string, kind?: 'ok' | 'err') => void
  route: string
  go: (route: string) => void
}

const Ctx = createContext<Store | null>(null)
export function useStore() {
  const s = useContext(Ctx)
  if (!s) throw new Error('StoreProvider manquant')
  return s
}
function currentRoute() {
  return window.location.hash.replace(/^#\/?/, '') || 'aujourdhui'
}

export function StoreProvider({ staff, children }: { staff: Staff; children: ReactNode }) {
  const [leads, setLeads] = useState<Lead[]>([])
  const [requests, setRequests] = useState<ApptRequest[]>([])
  const [appts, setAppts] = useState<Appt[]>([])
  const [dossiers, setDossiers] = useState<Dossier[]>([])
  const [loading, setLoading] = useState(true)
  const [loadError, setLoadError] = useState<string | null>(null)
  const [toasts, setToasts] = useState<Toast[]>([])
  const [route, setRoute] = useState(currentRoute())
  const busy = useRef(false)

  const toast = useCallback((msg: string, kind: 'ok' | 'err' = 'ok') => {
    const id = Date.now() + Math.random()
    setToasts((l) => [...l, { id, msg, kind }])
    setTimeout(() => setToasts((l) => l.filter((t) => t.id !== id)), kind === 'err' ? 6000 : 3000)
  }, [])

  const reload = useCallback(async () => {
    if (busy.current) return
    busy.current = true
    try {
      const today = startOfDay(new Date())
      const [l, r, a, d] = await Promise.all([
        supabase.from('leads').select('*').order('created_at', { ascending: false }).limit(500),
        supabase
          .from('appointment_requests')
          .select('*, dossiers(client_name, client_email, client_phone, title)')
          .eq('status', 'demande')
          .order('created_at', { ascending: true }),
        supabase
          .from('appointments')
          .select('*')
          .gte('starts_at', addDays(today, -120).toISOString())
          .lte('starts_at', addDays(today, 400).toISOString())
          .order('starts_at', { ascending: true }),
        supabase.from('dossiers').select('*').order('updated_at', { ascending: false }).limit(2000),
      ])
      const err = l.error || r.error || a.error || d.error
      if (err) throw err
      setLeads((l.data ?? []) as Lead[])
      setRequests((r.data ?? []) as ApptRequest[])
      setAppts((a.data ?? []) as Appt[])
      setDossiers((d.data ?? []) as Dossier[])
      setLoadError(null)
    } catch (e) {
      setLoadError(e instanceof Error ? e.message : 'Erreur de chargement')
    } finally {
      busy.current = false
      setLoading(false)
    }
  }, [])

  useEffect(() => {
    void reload()
    const timer = setInterval(reload, 60000)
    const onFocus = () => void reload()
    window.addEventListener('focus', onFocus)
    return () => {
      clearInterval(timer)
      window.removeEventListener('focus', onFocus)
    }
  }, [reload])

  useEffect(() => {
    const onHash = () => {
      setRoute(currentRoute())
      window.scrollTo(0, 0)
    }
    window.addEventListener('hashchange', onHash)
    return () => window.removeEventListener('hashchange', onHash)
  }, [])

  const go = useCallback((r: string) => {
    window.location.hash = `/${r}`
  }, [])

  return (
    <Ctx.Provider value={{ staff, leads, requests, appts, dossiers, loading, loadError, reload, toast, route, go }}>
      {children}
      <div className="toasts" role="status" aria-live="polite">
        {toasts.map((t) => (
          <div key={t.id} className={`toast ${t.kind}`}>
            {t.msg}
          </div>
        ))}
      </div>
    </Ctx.Provider>
  )
}
