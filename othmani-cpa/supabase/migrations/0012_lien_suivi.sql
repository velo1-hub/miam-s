-- Lien de suivi : une adresse secrète par dossier, sans connexion, qui montre seulement l'avancement
-- (étape, prochaine étape, échéance, documents demandés et reçus). Aucun fichier ne peut y être ouvert.
-- Le cabinet crée, renouvelle ou désactive le lien depuis le CRM.
alter table public.dossiers add column if not exists share_token text unique
  check (share_token is null or char_length(share_token) between 32 and 64);

create or replace function public.dossier_suivi(p_token text) returns jsonb
language sql stable security definer set search_path = public as $$
  select jsonb_build_object(
    'client_name', d.client_name,
    'title', d.title,
    'kind', d.kind,
    'tax_year', d.tax_year,
    'status', d.status,
    'next_step', d.next_step,
    'due_date', d.due_date,
    'updated_at', d.updated_at,
    'requests', coalesce((select jsonb_agg(jsonb_build_object('label', r.label, 'received', r.received) order by r.created_at)
                          from public.document_requests r where r.dossier_id = d.id), '[]'::jsonb),
    'documents', coalesce((select jsonb_agg(jsonb_build_object('name', f.name, 'at', f.created_at, 'from', f.uploader_role) order by f.created_at desc)
                           from public.documents f where f.dossier_id = d.id), '[]'::jsonb))
  from public.dossiers d
  where p_token is not null and char_length(p_token) between 32 and 64 and d.share_token = p_token
$$;
revoke all on function public.dossier_suivi(text) from public;
grant execute on function public.dossier_suivi(text) to anon, authenticated;

-- Types de fichiers acceptés dans le stockage privé : on ajoute les formats de bureau courants.
update storage.buckets set allowed_mime_types = array[
  'application/pdf', 'image/jpeg', 'image/png', 'image/webp', 'image/heic', 'image/heif', 'image/gif', 'image/tiff',
  'text/csv', 'text/plain', 'application/rtf', 'text/rtf', 'application/xml', 'text/xml',
  'application/vnd.ms-excel', 'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet',
  'application/msword', 'application/vnd.openxmlformats-officedocument.wordprocessingml.document',
  'application/vnd.ms-powerpoint', 'application/vnd.openxmlformats-officedocument.presentationml.presentation',
  'application/vnd.oasis.opendocument.text', 'application/vnd.oasis.opendocument.spreadsheet',
  'application/zip', 'application/x-zip-compressed', 'message/rfc822', 'application/vnd.ms-outlook']
where id = 'documents';
