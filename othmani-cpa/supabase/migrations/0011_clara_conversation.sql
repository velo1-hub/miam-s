-- Conversation avec Clara : quand Clara enregistre une demande (rappel ou rendez-vous), le cabinet peut relire
-- l'échange complet, en plus du résumé. Visible par le personnel seulement (mêmes règles que le reste de « leads »).
alter table public.leads add column if not exists transcript jsonb
  check (transcript is null or (jsonb_typeof(transcript) = 'array' and length(transcript::text) <= 70000));

-- Même enregistrement que submit_lead (mêmes vérifications et mêmes freins), avec la conversation en plus.
create or replace function public.submit_lead_clara(
  p_lang text, p_name text, p_email text, p_phone text, p_audience text, p_topic text, p_message text, p_transcript jsonb
) returns uuid
language plpgsql security definer set search_path to 'public' as $$
declare
  v_id uuid;
  v_t jsonb := p_transcript;
begin
  if v_t is not null and (jsonb_typeof(v_t) <> 'array' or jsonb_array_length(v_t) > 60 or length(v_t::text) > 60000) then
    v_t := null; -- conversation trop longue ou mal formée : on garde la demande, sans la conversation
  end if;
  v_id := public.submit_lead('clara', p_lang, p_name, p_email, p_phone, p_audience, p_topic, p_message);
  if v_t is not null then update leads set transcript = v_t where id = v_id; end if;
  return v_id;
end $$;
revoke all on function public.submit_lead_clara(text, text, text, text, text, text, text, jsonb) from public;
grant execute on function public.submit_lead_clara(text, text, text, text, text, text, text, jsonb) to anon, authenticated;
