import { Icon } from '../components/Icon'
import { useState, type FormEvent } from 'react'
import { supabase } from '../supabase'
import { useStore } from '../store'
import { Field } from '../components/ui'

export function Account() {
  const { staff, toast } = useStore()
  const [code, setCode] = useState('')
  const [again, setAgain] = useState('')
  const [busy, setBusy] = useState(false)

  async function change(e: FormEvent) {
    e.preventDefault()
    if (code.length < 12) return toast('Au moins 12 caractères.', 'err')
    if (!/[A-Za-z]/.test(code) || !/\d/.test(code)) return toast('Mélangez des lettres et des chiffres.', 'err')
    if (code !== again) return toast('Les deux codes ne correspondent pas.', 'err')
    setBusy(true)
    const { error } = await supabase.auth.updateUser({ password: code })
    setBusy(false)
    if (error) return toast(error.message, 'err')
    setCode('')
    setAgain('')
    toast("Code d'accès changé")
  }
  async function signOutEverywhere() {
    const { error } = await supabase.auth.signOut({ scope: 'global' })
    if (error) toast(error.message, 'err')
  }

  return (
    <div className="page narrow">
      <header className="page-head">
        <div>
          <p className="eyebrow raw">{staff.email}</p>
          <h1>Mon compte</h1>
        </div>
      </header>

      <section className="card">
        <h3 className="card-title">Changer le code d'accès</h3>
        <form onSubmit={change} className="form">
          <Field label="Nouveau code" hint="12 caractères ou plus, lettres et chiffres" full>
            <input type="password" value={code} onChange={(e) => setCode(e.target.value)} autoComplete="new-password" minLength={12} required />
          </Field>
          <Field label="Confirmer" full>
            <input type="password" value={again} onChange={(e) => setAgain(e.target.value)} autoComplete="new-password" minLength={12} required />
          </Field>
          <div className="form-actions full">
            <span className="spacer" />
            <button className="btn primary" disabled={busy}>
              {busy ? '…' : 'Changer'}
            </button>
          </div>
        </form>
      </section>

      <section className="card">
        <h3 className="card-title">Sécurité</h3>
        <ul className="plain">
          <li><Icon name="lock" size={16} /> Seules les personnes du cabinet peuvent voir les données.</li>
          <li><Icon name="device" size={16} /> Vous restez connecté sur cet appareil jusqu'à ce que vous vous déconnectiez.</li>
          <li><Icon name="pin" size={16} /> Données hébergées au Canada (Montréal).</li>
        </ul>
        <div className="row-actions start">
          <button className="btn ghost" onClick={() => supabase.auth.signOut()}>
            Se déconnecter
          </button>
          <button className="btn ghost danger-text" onClick={signOutEverywhere}>
            Déconnecter tous mes appareils
          </button>
        </div>
        <p className="muted small">Appareil perdu ? Ouvrez le CRM ailleurs et touchez « Déconnecter tous mes appareils ».</p>
      </section>

      <p className="muted small center">Pilote Fiscal · conçu par Veloria Labs</p>
    </div>
  )
}
