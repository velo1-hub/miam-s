export const LEAD_STATUS: Record<string, string> = { nouveau: 'Nouveau', contacte: 'Contacté', rdv_a_confirmer: 'RDV à confirmer', client: 'Devenu client', ferme: 'Fermé' }
export const SOURCE: Record<string, string> = { contact: 'Formulaire du site', clara: 'Clara', telephone: 'Appel', autre: 'Autre' }
export const AUDIENCE: Record<string, string> = { moi: 'Particulier', entreprise: 'Entreprise' }
export const KIND: Record<string, string> = {
  impot_particulier: 'Impôt des particuliers',
  travailleur_autonome: 'Travailleur autonome',
  impot_societe: 'Impôt des sociétés',
  taxes: 'Taxes (TPS/TVQ)',
  etats_financiers: 'États financiers',
  tenue_de_livres: 'Tenue de livres',
  lettre_fisc: 'Lettre du fisc',
  autre: 'Autre',
}
export const DOSSIER_STATUS: Record<string, string> = {
  ouvert: 'Ouvert',
  documents_attendus: 'Documents attendus',
  en_preparation: 'En préparation',
  en_revision: 'En révision',
  a_signer: 'À signer',
  transmis: 'Transmis',
  ferme: 'Fermé',
}
export const MODE: Record<string, string> = { bureau: 'Au bureau', telephone: 'Téléphone', video: 'Vidéo' }
export const APPT_STATUS: Record<string, string> = { prevu: 'Prévu', fait: 'Fait', annule: 'Annulé', absent: 'Absent' }
export const PART: Record<string, string> = { matin: 'le matin', apres_midi: "l'après-midi", indifferent: 'à toute heure' }
/** Demandes encore à traiter. */
export const ACTIVE_LEAD = ['nouveau', 'contacte', 'rdv_a_confirmer']
/** Dossiers terminés : plus d'échéance à surveiller. */
export const DONE_DOSSIER = ['transmis', 'ferme']
