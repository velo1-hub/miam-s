/**
 * Suivi d'un dossier : documents rangés dans le dossier, documents demandés au client,
 * et lien de suivi (adresse secrète, sans connexion, qui ne montre que l'avancement).
 */
import { useCallback, useEffect, useRef, useState, type FormEvent } from 'react'
import { supabase } from '../supabase'
import { useStore } from '../store'
import type { Doc, DocRequest, Dossier } from '../types'
import { SITE, fmtDateShort } from '../util'
import { Icon } from './Icon'

const fmtSize = (n: number) => (n > 1048576 ? `${(n / 1048576).toFixed(1).replace('.', ',')} Mo` : `${Math.max(1, Math.round(n / 1024))} ko`)
const MAX = 25 * 1024 * 1024
const ACCEPT = '.pdf,.jpg,.jpeg,.png,.webp,.heic,.heif,.gif,.tif,.tiff,.csv,.txt,.rtf,.xml,.xls,.xlsx,.doc,.docx,.ppt,.pptx,.odt,.ods,.zip,.eml,.msg'
/** Certains fichiers arrivent sans type (selon l'appareil) : on le déduit de l'extension. */
const TYPES: Record<string, string> = {
  pdf: 'application/pdf', jpg: 'image/jpeg', jpeg: 'image/jpeg', png: 'image/png', webp: 'image/webp', heic: 'image/heic', heif: 'image/heif', gif: 'image/gif',
  tif: 'image/tiff', tiff: 'image/tiff', csv: 'text/csv', txt: 'text/plain', rtf: 'application/rtf', xml: 'application/xml', xls: 'application/vnd.ms-excel',
  xlsx: 'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet', doc: 'application/msword',
  docx: 'application/vnd.openxmlformats-officedocument.wordprocessingml.document', ppt: 'application/vnd.ms-powerpoint',
  pptx: 'application/vnd.openxmlformats-officedocument.presentationml.presentation', odt: 'application/vnd.oasis.opendocument.text',
  ods: 'application/vnd.oasis.opendocument.spreadsheet', zip: 'application/zip', eml: 'message/rfc822', msg: 'application/vnd.ms-outlook',
}
const ALLOWED = new Set([...Object.values(TYPES), 'text/rtf', 'text/xml', 'application/x-zip-compressed'])
/** Type envoyé au stockage ; vide si le fichier n'est pas d'un format accepté. */
const typeOf = (f: File) => {
  const byName = TYPES[f.name.split('.').pop()?.toLowerCase() ?? ''] ?? ''
  return byName && ALLOWED.has(f.type) ? f.type : byName
}

export function DossierFiles({ d }: { d: Dossier }) {
  const { toast, reload } = useStore()
  const [docs, setDocs] = useState<Doc[]>([])
  const [reqs, setReqs] = useState<DocRequest[]>([])
  const [loaded, setLoaded] = useState(false)
  const [sending, setSending] = useState('')
  const [label, setLabel] = useState('')
  const [busy, setBusy] = useState(false)
  const input = useRef<HTMLInputElement>(null)

  const load = useCallback(async () => {
    const [a, b] = await Promise.all([
      supabase.from('documents').select('*').eq('dossier_id', d.id).order('created_at', { ascending: false }),
      supabase.from('document_requests').select('*').eq('dossier_id', d.id).order('created_at', { ascending: true }),
    ])
    if (!a.error) setDocs((a.data ?? []) as Doc[])
    if (!b.error) setReqs((b.data ?? []) as DocRequest[])
    setLoaded(true)
  }, [d.id])
  useEffect(() => {
    setLoaded(false)
    void load()
  }, [load])

  async function upload(files: FileList | null) {
    if (!files?.length) return
    const failed: string[] = []
    let n = 0
    for (const f of Array.from(files)) {
      n++
      setSending(`Dépôt ${n} sur ${files.length}…`)
      const type = typeOf(f)
      if (f.size > MAX || !type) {
        failed.push(`${f.name} (${f.size > MAX ? 'plus de 25 Mo' : 'type de fichier non accepté'})`)
        continue
      }
      const safe = f.name.normalize('NFD').replace(/[̀-ͯ]/g, '').replace(/[^a-zA-Z0-9._-]+/g, '-').slice(-80)
      const path = `${d.id}/${crypto.randomUUID()}-${safe}`
      const up = await supabase.storage.from('documents').upload(path, f, { contentType: type })
      if (up.error) {
        failed.push(`${f.name} (${up.error.message})`)
        continue
      }
      const ins = await supabase.from('documents').insert({ dossier_id: d.id, uploader_role: 'cabinet', path, name: f.name.slice(0, 200), size: f.size })
      if (ins.error) {
        // Pas de fichier orphelin : la ligne n'a pas été créée, on retire le fichier.
        await supabase.storage.from('documents').remove([path])
        failed.push(`${f.name} (${ins.error.message})`)
      }
    }
    if (input.current) input.current.value = ''
    setSending('')
    if (failed.length) toast(`Non déposé : ${failed.join(' ; ')}`, 'err')
    else toast(n > 1 ? `${n} documents déposés` : 'Document déposé')
    void load()
  }
  async function open(doc: Doc) {
    // Fenêtre ouverte tout de suite (sinon Safari la bloque), adresse fixée après la réponse.
    const w = window.open('', '_blank')
    const { data } = await supabase.storage.from('documents').createSignedUrl(doc.path, 120)
    if (!data?.signedUrl) {
      w?.close()
      return toast("Ce document ne peut pas être ouvert pour l'instant.", 'err')
    }
    if (w) {
      w.opener = null
      w.location.href = data.signedUrl
    } else window.location.href = data.signedUrl
  }
  async function remove(doc: Doc) {
    if (!window.confirm(`Supprimer « ${doc.name} » ? Le fichier sera effacé pour de bon.`)) return
    const { error } = await supabase.from('documents').delete().eq('id', doc.id)
    if (error) return toast(error.message, 'err')
    await supabase.storage.from('documents').remove([doc.path])
    toast('Document supprimé')
    void load()
  }
  async function addReq(e: FormEvent) {
    e.preventDefault()
    const text = label.trim()
    if (!text) return
    setBusy(true)
    const { error } = await supabase.from('document_requests').insert({ dossier_id: d.id, label: text.slice(0, 200) })
    setBusy(false)
    if (error) return toast(error.message, 'err')
    setLabel('')
    void load()
  }
  async function tick(r: DocRequest) {
    setReqs((l) => l.map((x) => (x.id === r.id ? { ...x, received: !r.received } : x)))
    const { error } = await supabase.from('document_requests').update({ received: !r.received }).eq('id', r.id)
    if (error) toast(error.message, 'err')
    void load()
  }
  async function dropReq(r: DocRequest) {
    if (!window.confirm(`Retirer « ${r.label} » de la liste ?`)) return
    const { error } = await supabase.from('document_requests').delete().eq('id', r.id)
    if (error) return toast(error.message, 'err')
    void load()
  }

  // Lien de suivi
  const url = d.share_token ? `${SITE}/suivi/#${d.share_token}` : null
  async function setToken(token: string | null, done: string) {
    const { error } = await supabase.from('dossiers').update({ share_token: token }).eq('id', d.id)
    if (error) return toast(error.message, 'err')
    await reload()
    toast(done)
  }
  function newToken() {
    const b = crypto.getRandomValues(new Uint8Array(24))
    return btoa(String.fromCharCode(...b)).replace(/\+/g, '-').replace(/\//g, '_')
  }
  async function copy() {
    if (!url) return
    try {
      await navigator.clipboard.writeText(url)
      toast('Lien copié')
    } catch {
      window.prompt('Copiez le lien :', url)
    }
  }
  const mail = url
    ? `mailto:${encodeURIComponent(d.client_email)}?subject=${encodeURIComponent('Suivi de votre dossier chez Othmani CPA')}&body=${encodeURIComponent(
        `Bonjour ${d.client_name},\n\nVous pouvez suivre l'avancement de votre dossier « ${d.title} » à cette adresse :\n\n${url}\n\nCe lien vous est personnel : merci de ne pas le partager. Il montre l'étape en cours et les documents reçus ou attendus ; aucun document ne peut y être ouvert.\n\nOthmani CPA`,
      )}`
    : null
  const got = reqs.filter((r) => r.received).length

  return (
    <>
      <div className="two-col">
        <section className="card">
          <div className="card-title-row">
            <h3 className="card-title">Documents{docs.length > 0 ? ` (${docs.length})` : ''}</h3>
            <label className={`btn ghost small file-btn ${sending ? 'disabled' : ''}`}>
              <Icon name="upload" size={15} /> {sending || 'Déposer'}
              <input ref={input} type="file" multiple hidden disabled={!!sending} accept={ACCEPT} onChange={(e) => void upload(e.target.files)} />
            </label>
          </div>
          {!loaded ? (
            <p className="muted small">Chargement…</p>
          ) : docs.length === 0 ? (
            <p className="muted small">Aucun document dans ce dossier.</p>
          ) : (
            <ul className="files">
              {docs.map((doc) => (
                <li key={doc.id}>
                  <Icon name="file" size={18} />
                  <button className="file-main" onClick={() => void open(doc)} title="Ouvrir">
                    <strong>{doc.name}</strong>
                    <span>
                      {doc.uploader_role === 'client' ? 'Déposé par le client' : 'Cabinet'} · {fmtDateShort(doc.created_at)} · {fmtSize(doc.size)}
                    </span>
                  </button>
                  <button className="icon-btn quiet" onClick={() => void remove(doc)} aria-label={`Supprimer ${doc.name}`}>
                    <Icon name="trash" size={16} />
                  </button>
                </li>
              ))}
            </ul>
          )}
          <p className="muted small">PDF, photo, Word, Excel et autres fichiers courants, 25 Mo au plus. Stockage privé : le client ne les voit qu'en se connectant à son espace client.</p>
        </section>

        <section className="card">
          <h3 className="card-title">Documents demandés{reqs.length > 0 ? ` (${got} sur ${reqs.length} reçus)` : ''}</h3>
          {loaded && reqs.length === 0 && <p className="muted small">Rien de demandé pour l'instant.</p>}
          {reqs.length > 0 && (
            <ul className="reqs">
              {reqs.map((r) => (
                <li key={r.id} className={r.received ? 'got' : ''}>
                  <label>
                    <input type="checkbox" checked={r.received} onChange={() => void tick(r)} />
                    <span>{r.label}</span>
                  </label>
                  <button className="icon-btn quiet" onClick={() => void dropReq(r)} aria-label={`Retirer ${r.label}`}>
                    <Icon name="x" size={15} />
                  </button>
                </li>
              ))}
            </ul>
          )}
          <form onSubmit={addReq} className="req-form">
            <input value={label} onChange={(e) => setLabel(e.target.value)} maxLength={200} placeholder="Ex. : Relevé 1 de 2025" aria-label="Document à demander" />
            <button className="btn primary" disabled={busy || !label.trim()}>
              Ajouter
            </button>
          </form>
        </section>
      </div>

      <section className="card">
        <h3 className="card-title">Lien de suivi pour le client</h3>
        {url ? (
          <>
            <div className="share-url">
              <Icon name="link" size={16} />
              <input readOnly value={url} onFocus={(e) => e.currentTarget.select()} aria-label="Lien de suivi" />
            </div>
            <div className="share-actions">
              <button className="btn primary small" onClick={() => void copy()}>
                <Icon name="copy" size={15} /> Copier
              </button>
              {mail && (
                <a className="btn ghost small" href={mail}>
                  <Icon name="mail" size={15} /> Envoyer par courriel
                </a>
              )}
              <a className="btn ghost small" href={url} target="_blank" rel="noreferrer">
                <Icon name="eye" size={15} /> Voir la page
              </a>
              <button
                className="link small"
                onClick={() => window.confirm("Créer un nouveau lien ? L'ancien cessera de fonctionner.") && void setToken(newToken(), 'Nouveau lien créé')}
              >
                Renouveler
              </button>
              <button className="link small danger" onClick={() => window.confirm('Désactiver le lien ? Le client ne pourra plus ouvrir sa page de suivi.') && void setToken(null, 'Lien désactivé')}>
                Désactiver
              </button>
            </div>
          </>
        ) : (
          <button className="btn primary" onClick={() => void setToken(newToken(), 'Lien de suivi créé')}>
            <Icon name="link" size={16} /> Créer le lien de suivi
          </button>
        )}
        <p className="muted small">
          Sans mot de passe : toute personne qui a ce lien voit l'étape du dossier, la prochaine étape, l'échéance et la liste des documents demandés et reçus (leur nom, pas leur contenu). Les notes et
          les fichiers n'y apparaissent jamais.
        </p>
      </section>
    </>
  )
}
