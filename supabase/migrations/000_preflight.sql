-- 000_preflight.sql
-- Rode PRIMEIRO, uma única vez, antes de 001.
-- Aborta com erro se qualquer objeto com o mesmo nome já existir no projeto,
-- para garantir que nenhuma tabela, função, política ou bucket existente seja alterada.
-- Não altera nada no banco.

do $$
declare
  conflitos text[] := array[]::text[];
  nome text;
begin
  foreach nome in array array[
    'profiles','cities','job_categories','companies','company_documents','candidate_profiles',
    'candidate_experiences','candidate_education','candidate_skills','jobs','applications',
    'saved_jobs','notifications','reports','admin_actions','featured_jobs','settings'
  ]
  loop
    if to_regclass('public.' || nome) is not null then
      conflitos := conflitos || ('tabela public.' || nome);
    end if;
  end loop;

  foreach nome in array array[
    'is_admin','owns_company','guard_profile_role','guard_company_columns','guard_job_columns',
    'register_company','ensure_my_profile','public_stats','set_updated_at'
  ]
  loop
    if exists (
      select 1 from pg_proc p join pg_namespace n on n.oid = p.pronamespace
      where n.nspname = 'public' and p.proname = nome
    ) then
      conflitos := conflitos || ('função public.' || nome);
    end if;
  end loop;

  if exists (select 1 from storage.buckets where id in ('resumes', 'company-logos')) then
    conflitos := conflitos || 'bucket resumes ou company-logos';
  end if;

  if array_length(conflitos, 1) > 0 then
    raise exception 'PREFLIGHT: já existem no projeto: %. Nada foi alterado. Não continue sem revisar.', conflitos;
  end if;

  raise notice 'PREFLIGHT OK: nenhum conflito de nomes encontrado.';
end $$;
