-- 004_public_stats.sql
-- Estatísticas públicas AGREGADAS (somente contagens). Não expõe nenhum dado pessoal.
-- Nunca retorna números fictícios: se não há dados, retorna zero.

create or replace function public.public_stats()
returns json
language sql
stable
security definer
set search_path = ''
as $$
  select json_build_object(
    'jobs', (select count(*) from public.jobs
             where status = 'APPROVED' and (deadline is null or deadline >= current_date)),
    'companies', (select count(*) from public.companies where status in ('APROVADA', 'VERIFIED')),
    'candidates', (select count(*) from public.profiles where role = 'candidate'),
    'applications', (select count(*) from public.applications)
  );
$$;

grant execute on function public.public_stats() to anon, authenticated;
