import { createClient } from '@supabase/supabase-js'

// Clé publique (publishable) : l'accès aux données est protégé par les règles RLS
// de la base (seul le personnel du cabinet, inscrit dans la table « staff », voit les données).
const SUPABASE_URL = 'https://jecxgqdzwnoxunnyefne.supabase.co'
const SUPABASE_KEY = 'sb_publishable_Kok5ESMW3XY9D8yA1aiaXA_ivyiwPM_'

export const supabase = createClient(SUPABASE_URL, SUPABASE_KEY, {
  auth: { persistSession: true, autoRefreshToken: true, storageKey: 'pilote-fiscal-crm' },
})
