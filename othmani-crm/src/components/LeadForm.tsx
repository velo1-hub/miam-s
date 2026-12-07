import { useState, type FormEvent } from 'react'
import { supabase } from '../supabase'
import { useStore } from '../store'
import { cleanEmail, isEmail } from '../util'
import { Field } from './ui'

/** Demande reçue par téléphone, saisie par le cabinet. */
export function LeadForm({ onDone }: { onDone: () => void }) {
  const { reload, toast } = useStore()
  const [name, setName] = useState('')
  const [phone, setPhone] = useState('')
  const [email, setEmail] = useState('')
  const [audience, setAudience] = useState<'moi' | 'entreprise'>('moi')
  const [topic, setTopic] = useState('')
  const [message, setMessage] = useState('')
  const [busy, setBusy] = useState(false)

  async function submit(e: FormEvent) {
    e.preventDefault()
    if (!name.trim()) return toast('Indiquez un nom.', 'err')
    if (email.trim() && !isEmail(email)) return toast('Le courriel ne semble pas valide.', 'err')
    setBusy(true)
    const { error } = await supabase.from('leads').insert({
      source: 'telephone',
      name: name.trim().slice(0, 120),
      phone: phone.trim() || null,
      email: cleanEmail(email),
      audience,
      topic: topic.trim().slice(0, 120) || null,
      message: message.trim().slice(0, 4000),
      status: 'contacte',
    })
    setBusy(false)
    if (error) return toast(error.message, 'err')
    await reload()
    toast('Demande ajoutée')
    onDone()
  }

  return (
    <form onSubmit={submit} className="form">
      <Field label="Nom" full>
        <input value={name} onChange={(e) => setName(e.target.value)} required maxLength={120} autoComplete="off" />
      </Field>
      <Field label="Téléphone">
        <input value={phone} onChange={(e) => setPhone(e.target.value)} inputMode="tel" maxLength={40} autoComplete="off" />
      </Field>
      <Field label="Courriel">
        <input value={email} onChange={(e) => setEmail(e.target.value)} type="email" maxLength={200} autoComplete="off" />
      </Field>
      <Field label="Pour" full>
        <div className="seg">
          <button type="button" className={audience === 'moi' ? 'on' : ''} onClick={() => setAudience('moi')}>
            Particulier
          </button>
          <button type="button" className={audience === 'entreprise' ? 'on' : ''} onClick={() => setAudience('entreprise')}>
            Entreprise
          </button>
        </div>
      </Field>
      <Field label="Sujet" full>
        <input value={topic} onChange={(e) => setTopic(e.target.value)} maxLength={120} placeholder="Ex. lettre de Revenu Québec" />
      </Field>
      <Field label="Détails" full>
        <textarea value={message} onChange={(e) => setMessage(e.target.value)} rows={3} maxLength={4000} />
      </Field>
      <div className="form-actions full">
        <span className="spacer" />
        <button type="button" className="btn ghost" onClick={onDone}>
          Annuler
        </button>
        <button type="submit" className="btn primary" disabled={busy}>
          {busy ? 'Enregistrement…' : 'Ajouter'}
        </button>
      </div>
    </form>
  )
}
