export type LeadStatus = 'nouveau' | 'contacte' | 'rdv_a_confirmer' | 'client' | 'ferme'
export type Lead = {
  id: string
  created_at: string
  source: string
  lang: string
  name: string
  email: string | null
  phone: string | null
  audience: string | null
  topic: string | null
  message: string
  status: LeadStatus
  notes: string
  /** Échange avec Clara, quand la demande vient d'elle : « u » la personne, « a » Clara, « x » ce que Clara a enregistré. */
  transcript?: { r: 'u' | 'a' | 'x'; t: string }[] | null
}

export type DossierStatus = 'ouvert' | 'documents_attendus' | 'en_preparation' | 'en_revision' | 'a_signer' | 'transmis' | 'ferme'
export type Dossier = {
  id: string
  created_at: string
  updated_at: string
  client_name: string
  client_email: string
  client_phone: string | null
  title: string
  kind: string
  tax_year: number | null
  status: DossierStatus
  next_step: string
  due_date: string | null
  lead_id: string | null
  /** Jeton du lien de suivi envoyé au client ; vide si le lien n'existe pas ou a été désactivé. */
  share_token?: string | null
}

export type Mode = 'bureau' | 'telephone' | 'video'
export type ApptStatus = 'prevu' | 'fait' | 'annule' | 'absent'
export type Appt = {
  id: string
  starts_at: string
  duration_min: number
  mode: Mode
  status: ApptStatus
  client_name: string
  client_email: string | null
  client_phone: string | null
  topic: string
  notes: string
  dossier_id: string | null
  lead_id: string | null
  request_id: string | null
}

/** Demande de rendez-vous faite par un client depuis son portail. */
export type ApptRequest = {
  id: string
  dossier_id: string
  created_at: string
  preference: string
  mode: Mode
  status: string
  wished_date: string | null
  wished_part: 'matin' | 'apres_midi' | 'indifferent' | null
  dossiers: { client_name: string; client_email: string; client_phone: string | null; title: string } | null
}

export type DossierNote = { id: string; dossier_id: string; created_at: string; author: string; body: string }
export type Staff = { name: string; email: string }
export type Doc = { id: string; dossier_id: string; created_at: string; uploader_role: 'client' | 'cabinet'; path: string; name: string; size: number; request_id: string | null }
export type DocRequest = { id: string; dossier_id: string; created_at: string; label: string; received: boolean }
