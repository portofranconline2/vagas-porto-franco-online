-- 008: contador de visitas (somente o admin vê o número) e leitura de candidatos pelo admin.

-- Contadores agregados do site. Não guarda IP nem dados de quem visita.
create table if not exists public.site_stats (
  key text primary key,
  value bigint not null default 0,
  updated_at timestamptz not null default now()
);

alter table public.site_stats enable row level security;

drop policy if exists vpf_site_stats_admin on public.site_stats;
create policy vpf_site_stats_admin on public.site_stats for select to authenticated
  using ((select public.is_admin()));

-- Soma uma visita. Pode ser chamada por visitantes anônimos, mas só incrementa o contador.
create or replace function public.record_visit()
returns void
language plpgsql
security definer
set search_path = ''
as $$
begin
  insert into public.site_stats (key, value)
  values ('visitors', 1)
  on conflict (key) do update
    set value = public.site_stats.value + 1,
        updated_at = now();
end;
$$;

revoke all on function public.record_visit() from public;
grant execute on function public.record_visit() to anon, authenticated;

-- O admin passa a ver o perfil de candidato (inclui o caminho do currículo).
drop policy if exists vpf_candidate_profiles_admin_read on public.candidate_profiles;
create policy vpf_candidate_profiles_admin_read on public.candidate_profiles for select to authenticated
  using ((select public.is_admin()));
