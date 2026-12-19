-- Fluxo sem cadastro: anúncio -> questionário -> nome/WhatsApp no final.
-- Anônimo pode LER avaliações publicadas e INSERIR a própria triagem.
-- Anônimo NÃO lê triagens nem dados de ninguém.

-- 1) Leitura pública só de avaliações publicadas
grant select on public.assessments to anon;

drop policy if exists "published assessments read anon" on public.assessments;
create policy "published assessments read anon"
  on public.assessments
  for select
  to anon
  using (status = 'published');

-- 2) Insert anônimo de triagem, com amarras anti-abuso
grant insert on public.triagens to anon;

drop policy if exists "anon insert triage from public flow" on public.triagens;
create policy "anon insert triage from public flow"
  on public.triagens
  for insert
  to anon
  with check (
    respondent_user_id is null
    and lgpd_consent = true
    and crm_status = 'novo'
    and internal_notes = ''
    and length(trim(respondent_name)) between 2 and 120
    and length(trim(patient_name)) between 2 and 120
    and length(regexp_replace(patient_whatsapp, '\D', '', 'g')) between 10 and 15
    and length(patient_email) <= 160
    and jsonb_typeof(answers) = 'array'
    and jsonb_array_length(answers) between 1 and 200
    and total_score between 0 and 100
    and exists (
      select 1
      from public.assessments as assessment
      where assessment.id = triagens.assessment_id
        and assessment.status = 'published'
    )
  );
