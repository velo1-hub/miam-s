import { Icon } from './components/Icon'
import { useEffect, useState, type FormEvent } from 'react'
import type { Session } from '@supabase/supabase-js'
import { supabase } from './supabase'
import { StoreProvider, useStore } from './store'
import type { Staff } from './types'
import { ACTIVE_LEAD } from './labels'
import { Spinner } from './components/ui'
import { Account } from './views/Account'
import { Agenda } from './views/Agenda'
import { ClientDetail } from './views/ClientDetail'
import { Clients } from './views/Clients'
import { Requests } from './views/Requests'
import { Today } from './views/Today'

/** Compte proposé à la première ouverture ; ensuite, le dernier courriel utilisé sur l'appareil. */
const DEFAULT_EMAIL = 'zouhaier@othmanicpa.com'
const EMAIL_KEY = 'pilote-fiscal-email'
function rememberedEmail() {
  try {
    return localStorage.getItem(EMAIL_KEY) || DEFAULT_EMAIL
  } catch {
    return DEFAULT_EMAIL
  }
}

export default function App() {
  const [session, setSession] = useState<Session | null>(null)
  const [ready, setReady] = useState(false)
  const [staff, setStaff] = useState<Staff | 'denied' | null>(null)

  useEffect(() => {
    supabase.auth.getSession().then(({ data }) => {
      setSession(data.session)
      setReady(true)
    })
    const { data } = supabase.auth.onAuthStateChange((_event, s) => setSession(s))
    return () => data.subscription.unsubscribe()
  }, [])

  const userId = session?.user.id
  useEffect(() => {
    if (!session) {
      setStaff(null)
      return
    }
    let gone = false
    ;(async () => {
      const { data: ok, error } = await supabase.rpc('is_staff')
      if (gone) return
      if (error || ok !== true) {
        setStaff('denied')
        return
      }
      const email = (session.user.email ?? '').toLowerCase()
      const { data } = await supabase.from('staff').select('name,email').eq('email', email).maybeSingle()
      if (!gone) setStaff({ name: data?.name || email, email })
    })()
    return () => {
      gone = true
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [userId])

  if (!ready) return <Splash />
  if (!session) return <Login />
  if (staff === null) return <Splash />
  if (staff === 'denied') return <Denied email={session.user.email ?? ''} />
  return (
    <StoreProvider staff={staff}>
      <Shell />
    </StoreProvider>
  )
}

function Splash() {
  return (
    <div className="splash">
      <Spinner />
    </div>
  )
}

function Brand() {
  return (
    <div className="brand">
      <img src="/favicon.svg" alt="" width={34} height={34} />
      <div>
        <strong>Pilote Fiscal</strong>
        <span>Othmani CPA</span>
      </div>
    </div>
  )
}

function Login() {
  const [email, setEmail] = useState(rememberedEmail)
  const [changing, setChanging] = useState(false)
  const [code, setCode] = useState('')
  const [show, setShow] = useState(false)
  const [error, setError] = useState<string | null>(null)
  const [busy, setBusy] = useState(false)

  async function submit(e: FormEvent) {
    e.preventDefault()
    setBusy(true)
    setError(null)
    const who = email.trim().toLowerCase()
    const { error: err } = await supabase.auth.signInWithPassword({ email: who, password: code })
    setBusy(false)
    if (err) {
      setError(
        err.message.includes('Invalid login') ? 'Code incorrect.' : err.message.includes('rate') ? 'Trop de tentatives. Réessayez dans quelques minutes.' : err.message,
      )
      return
    }
    try {
      localStorage.setItem(EMAIL_KEY, who)
    } catch {
      /* stockage indisponible */
    }
  }

  return (
    <div className="login">
      <form className="login-card" onSubmit={submit}>
        <Brand />
        <h1>Espace du cabinet</h1>
        {changing ? (
          <label className="field full">
            <span className="field-label">Courriel du compte</span>
            <input type="email" value={email} onChange={(e) => setEmail(e.target.value)} autoComplete="username" required />
          </label>
        ) : (
          <p className="muted small">
            Compte : <strong>{email}</strong> ·{' '}
            <button type="button" className="link small" onClick={() => setChanging(true)}>
              Changer
            </button>
          </p>
        )}
        <label className="field full">
          <span className="field-label">Code d'accès</span>
          <div className="code-input">
            <input
              type={show ? 'text' : 'password'}
              value={code}
              onChange={(e) => setCode(e.target.value)}
              autoComplete="current-password"
              autoCapitalize="off"
              autoCorrect="off"
              spellCheck={false}
              required
              autoFocus
            />
            <button type="button" className="code-eye" onClick={() => setShow((v) => !v)} aria-label={show ? 'Masquer le code' : 'Afficher le code'}>
              <Icon name={show ? 'eye-off' : 'eye'} />
            </button>
          </div>
        </label>
        {error && <p className="form-error">{error}</p>}
        <button className="btn primary block" disabled={busy || !code}>
          {busy ? 'Vérification…' : 'Entrer'}
        </button>
        <p className="muted small center">Vous resterez connecté sur cet appareil.</p>
      </form>
    </div>
  )
}

function Denied({ email }: { email: string }) {
  return (
    <div className="login">
      <div className="login-card">
        <Brand />
        <h1>Accès réservé</h1>
        <p className="muted">
          Le compte <strong>{email}</strong> ne fait pas partie du cabinet.
        </p>
        <button className="btn primary block" onClick={() => supabase.auth.signOut()}>
          Changer de compte
        </button>
      </div>
    </div>
  )
}

function Shell() {
  const { route, go, leads, requests, loadError, loading, staff } = useStore()
  const [section, id] = route.split('/')
  const todo = leads.filter((l) => ACTIVE_LEAD.includes(l.status) && l.status !== 'contacte').length + requests.length
  const nav = [
    { key: 'aujourdhui', label: "Aujourd'hui", icon: 'home' as const },
    { key: 'demandes', label: 'Demandes', icon: 'inbox' as const, count: todo },
    { key: 'rdv', label: 'Rendez-vous', icon: 'calendar' as const },
    { key: 'clients', label: 'Clients', icon: 'users' as const },
  ]
  let view
  switch (section) {
    case 'demandes':
      view = <Requests openId={id} />
      break
    case 'rdv':
      view = <Agenda />
      break
    case 'clients':
      view = id ? <ClientDetail id={id} /> : <Clients />
      break
    case 'compte':
      view = <Account />
      break
    default:
      view = <Today />
  }
  return (
    <div className="shell">
      <aside className="side">
        <Brand />
        <nav className="nav">
          {nav.map((n) => (
            <button
              key={n.key}
              className={`nav-item ${section === n.key || (n.key === 'aujourdhui' && !nav.some((x) => x.key === section) && section !== 'compte') ? 'on' : ''}`}
              onClick={() => go(n.key)}
            >
              <span className="nav-icon" aria-hidden>
                <Icon name={n.icon} size={19} />
              </span>
              <span className="nav-label">{n.label}</span>
              {!!n.count && <span className="nav-count">{n.count}</span>}
            </button>
          ))}
        </nav>
        <button className={`me ${section === 'compte' ? 'on' : ''}`} onClick={() => go('compte')}>
          <span className="avatar sm" aria-hidden>
            {staff.name.charAt(0).toUpperCase()}
          </span>
          <span className="me-name">{staff.name}</span>
        </button>
      </aside>
      <main className="main">
        {loadError && <div className="banner err">Connexion à la base impossible : {loadError}. Nouvel essai automatique…</div>}
        {loading ? (
          <div className="splash inline">
            <Spinner />
          </div>
        ) : (
          view
        )}
      </main>
    </div>
  )
}
