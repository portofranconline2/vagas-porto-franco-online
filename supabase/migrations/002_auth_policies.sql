-- 002_auth_policies.sql
-- Segurança: RLS em todas as tabelas do domínio, papéis (candidate/company/admin)
-- verificados NO BANCO, proteção de colunas sensíveis e buckets de Storage privados.
-- Depende de 001_initial_schema.sql. Idempotente.

-- ---------- Funções auxiliares (security definer, search_path fixo) ----------
create or replace function public.is_admin()
returns boolean
language sql
stable
security definer
set search_path = ''
as $$
  select exists (
    select 1 from public.profiles p
    where p.id = (select auth.uid()) and p.role = 'admin'
  );
$$;

create or replace function public.owns_company(p_company_id uuid)
returns boolean
language sql
stable
security definer
set search_path = ''
as $$
  select exists (
    select 1 from public.companies c
    where c.id = p_company_id and c.owner_id = (select auth.uid())
  );
$$;

-- ---------- Perfil do candidato criado pelo próprio app (sem trigger em auth.users) ----------
-- Não há trigger global em auth.users: ele é compartilhado com o sistema já existente.
-- O app chama esta função após o login. Sempre cria papel 'candidate' (nunca admin).
create or replace function public.ensure_my_profile(p_full_name text default '')
returns void
language plpgsql
security definer
set search_path = ''
as $$
declare
  v_uid uuid := (select auth.uid());
begin
  if v_uid is null then
    raise exception 'Faça login para continuar';
  end if;

  insert into public.profiles (id, role, full_name)
  values (v_uid, 'candidate', left(coalesce(p_full_name, ''), 120))
  on conflict (id) do nothing;

  insert into public.candidate_profiles (profile_id) values (v_uid) on conflict do nothing;
end;
$$;

grant execute on function public.ensure_my_profile(text) to authenticated;

-- ---------- Guardas de colunas sensíveis ----------
-- Usuário comum não altera papel, status, verificação ou destaque.
-- Quando auth.uid() é nulo (SQL Editor / service role no servidor), o RLS já limitou a escrita.
create or replace function public.guard_profile_role()
returns trigger
language plpgsql
security definer
set search_path = ''
as $$
begin
  if new.role is distinct from old.role
     and (select auth.uid()) is not null
     and current_setting('app.role_change', true) is distinct from 'on'
     and not public.is_admin() then
    raise exception 'Alteração de papel não permitida';
  end if;
  return new;
end;
$$;

drop trigger if exists trg_guard_profile_role on public.profiles;
create trigger trg_guard_profile_role
  before update on public.profiles
  for each row execute function public.guard_profile_role();

create or replace function public.guard_company_columns()
returns trigger
language plpgsql
security definer
set search_path = ''
as $$
begin
  if (select auth.uid()) is not null and not public.is_admin() then
    if new.status is distinct from old.status
       or new.is_verified is distinct from old.is_verified
       or new.featured is distinct from old.featured
       or new.owner_id is distinct from old.owner_id then
      raise exception 'Somente administradores podem alterar status, verificação ou destaque da empresa';
    end if;
  end if;
  return new;
end;
$$;

drop trigger if exists trg_guard_company_columns on public.companies;
create trigger trg_guard_company_columns
  before update on public.companies
  for each row execute function public.guard_company_columns();

create or replace function public.guard_job_columns()
returns trigger
language plpgsql
security definer
set search_path = ''
as $$
begin
  if (select auth.uid()) is not null and not public.is_admin() then
    -- a empresa só pode pausar/reabrir (APPROVED <-> PAUSED) ou encerrar (CLOSED)
    if new.status is distinct from old.status then
      if not (
        (old.status = 'APPROVED' and new.status in ('PAUSED', 'CLOSED'))
        or (old.status = 'PAUSED' and new.status in ('APPROVED', 'CLOSED'))
      ) then
        raise exception 'Transição de status não permitida para a empresa';
      end if;
    end if;
    if new.featured is distinct from old.featured
       or new.views_count is distinct from old.views_count
       or new.rejection_reason is distinct from old.rejection_reason
       or new.published_at is distinct from old.published_at
       or new.company_id is distinct from old.company_id then
      raise exception 'Campos restritos ao administrador';
    end if;
  end if;
  return new;
end;
$$;

drop trigger if exists trg_guard_job_columns on public.jobs;
create trigger trg_guard_job_columns
  before update on public.jobs
  for each row execute function public.guard_job_columns();

-- Empresa cadastra a própria empresa e vira 'company' de forma controlada
create or replace function public.register_company(
  p_legal_name text,
  p_trade_name text,
  p_slug text,
  p_cnpj text,
  p_city_id integer,
  p_responsible_name text,
  p_responsible_role text
)
returns uuid
language plpgsql
security definer
set search_path = ''
as $$
declare
  v_uid uuid := (select auth.uid());
  v_company_id uuid;
begin
  if v_uid is null then
    raise exception 'Faça login para cadastrar uma empresa';
  end if;
  if exists (select 1 from public.companies where owner_id = v_uid) then
    raise exception 'Este usuário já possui uma empresa cadastrada';
  end if;

  perform set_config('app.role_change', 'on', true);
  update public.profiles set role = 'company' where id = v_uid and role = 'candidate';
  perform set_config('app.role_change', 'off', true);

  insert into public.companies (
    owner_id, legal_name, trade_name, slug, cnpj, city_id,
    responsible_name, responsible_role, status
  )
  values (
    v_uid, p_legal_name, p_trade_name, p_slug, p_cnpj, p_city_id,
    p_responsible_name, p_responsible_role, 'PENDENTE'
  )
  returning id into v_company_id;

  return v_company_id;
end;
$$;

-- ---------- Ativação de RLS ----------
alter table public.profiles enable row level security;
alter table public.cities enable row level security;
alter table public.job_categories enable row level security;
alter table public.companies enable row level security;
alter table public.company_documents enable row level security;
alter table public.candidate_profiles enable row level security;
alter table public.candidate_experiences enable row level security;
alter table public.candidate_education enable row level security;
alter table public.candidate_skills enable row level security;
alter table public.jobs enable row level security;
alter table public.applications enable row level security;
alter table public.saved_jobs enable row level security;
alter table public.notifications enable row level security;
alter table public.reports enable row level security;
alter table public.admin_actions enable row level security;
alter table public.featured_jobs enable row level security;
alter table public.settings enable row level security;

-- Recria políticas de forma idempotente
do $$
declare r record;
begin
  for r in
    select schemaname, tablename, policyname from pg_policies
    where schemaname = 'public' and policyname like 'vpf\_%'
      and tablename in ('profiles','cities','job_categories','companies','company_documents','candidate_profiles',
        'candidate_experiences','candidate_education','candidate_skills','jobs','applications','saved_jobs',
        'notifications','reports','admin_actions','featured_jobs','settings')
  loop
    execute format('drop policy if exists %I on %I.%I', r.policyname, r.schemaname, r.tablename);
  end loop;
end $$;

-- profiles
create policy vpf_profiles_select on public.profiles for select to authenticated
  using (id = (select auth.uid()) or (select public.is_admin()));
create policy vpf_profiles_insert on public.profiles for insert to authenticated
  with check (id = (select auth.uid()) and role = 'candidate');
create policy vpf_profiles_update on public.profiles for update to authenticated
  using (id = (select auth.uid()) or (select public.is_admin()))
  with check (id = (select auth.uid()) or (select public.is_admin()));

-- cidades e categorias: leitura pública, escrita só admin
create policy vpf_cities_read on public.cities for select to anon, authenticated using (true);
create policy vpf_cities_admin on public.cities for all to authenticated
  using ((select public.is_admin())) with check ((select public.is_admin()));
create policy vpf_categories_read on public.job_categories for select to anon, authenticated using (true);
create policy vpf_categories_admin on public.job_categories for all to authenticated
  using ((select public.is_admin())) with check ((select public.is_admin()));

-- empresas: públicas só quando aprovadas; dono vê e edita a sua; admin tudo
create policy vpf_companies_public_read on public.companies for select to anon, authenticated
  using (status in ('APROVADA', 'VERIFIED'));
create policy vpf_companies_owner_read on public.companies for select to authenticated
  using (owner_id = (select auth.uid()));
create policy vpf_companies_owner_update on public.companies for update to authenticated
  using (owner_id = (select auth.uid())) with check (owner_id = (select auth.uid()));
create policy vpf_companies_admin on public.companies for all to authenticated
  using ((select public.is_admin())) with check ((select public.is_admin()));

create policy vpf_company_docs_owner on public.company_documents for all to authenticated
  using ((select public.owns_company(company_id)) or (select public.is_admin()))
  with check ((select public.owns_company(company_id)) or (select public.is_admin()));

-- perfil e currículo do candidato: somente o próprio titular (e admin)
create policy vpf_candidate_profiles_own on public.candidate_profiles for all to authenticated
  using (profile_id = (select auth.uid()) or (select public.is_admin()))
  with check (profile_id = (select auth.uid()) or (select public.is_admin()));
create policy vpf_candidate_experiences_own on public.candidate_experiences for all to authenticated
  using (profile_id = (select auth.uid()) or (select public.is_admin()))
  with check (profile_id = (select auth.uid()));
create policy vpf_candidate_education_own on public.candidate_education for all to authenticated
  using (profile_id = (select auth.uid()) or (select public.is_admin()))
  with check (profile_id = (select auth.uid()));
create policy vpf_candidate_skills_own on public.candidate_skills for all to authenticated
  using (profile_id = (select auth.uid()) or (select public.is_admin()))
  with check (profile_id = (select auth.uid()));

-- vagas: públicas só quando aprovadas e dentro do prazo; empresa gerencia as suas
create policy vpf_jobs_public_read on public.jobs for select to anon, authenticated
  using (
    status = 'APPROVED'
    and (deadline is null or deadline >= current_date)
    and exists (
      select 1 from public.companies c
      where c.id = jobs.company_id and c.status in ('APROVADA', 'VERIFIED')
    )
  );
create policy vpf_jobs_owner_read on public.jobs for select to authenticated
  using ((select public.owns_company(company_id)));
create policy vpf_jobs_owner_insert on public.jobs for insert to authenticated
  with check ((select public.owns_company(company_id)) and status = 'PENDING');
create policy vpf_jobs_owner_update on public.jobs for update to authenticated
  using ((select public.owns_company(company_id)))
  with check ((select public.owns_company(company_id)));
create policy vpf_jobs_admin on public.jobs for all to authenticated
  using ((select public.is_admin())) with check ((select public.is_admin()));

-- candidaturas: candidato vê e cria as suas (só em vaga aprovada); empresa dona vê e atualiza
create policy vpf_applications_candidate_read on public.applications for select to authenticated
  using (candidate_id = (select auth.uid()));
create policy vpf_applications_candidate_insert on public.applications for insert to authenticated
  with check (
    candidate_id = (select auth.uid())
    and exists (
      select 1 from public.jobs j
      where j.id = job_id and j.status = 'APPROVED' and j.company_id = applications.company_id
    )
  );
create policy vpf_applications_company_read on public.applications for select to authenticated
  using ((select public.owns_company(company_id)));
create policy vpf_applications_company_update on public.applications for update to authenticated
  using ((select public.owns_company(company_id)))
  with check ((select public.owns_company(company_id)));
create policy vpf_applications_admin on public.applications for all to authenticated
  using ((select public.is_admin())) with check ((select public.is_admin()));

-- vagas salvas: somente o próprio usuário
create policy vpf_saved_jobs_own on public.saved_jobs for all to authenticated
  using (profile_id = (select auth.uid())) with check (profile_id = (select auth.uid()));

-- notificações: o destinatário lê e marca como lida
create policy vpf_notifications_own_read on public.notifications for select to authenticated
  using (profile_id = (select auth.uid()));
create policy vpf_notifications_own_update on public.notifications for update to authenticated
  using (profile_id = (select auth.uid())) with check (profile_id = (select auth.uid()));

-- denúncias: qualquer usuário logado registra; só admin analisa
create policy vpf_reports_insert on public.reports for insert to authenticated
  with check (reporter_id = (select auth.uid()));
create policy vpf_reports_admin on public.reports for all to authenticated
  using ((select public.is_admin())) with check ((select public.is_admin()));

-- auditoria, destaques e configurações: somente admin
create policy vpf_admin_actions_admin on public.admin_actions for all to authenticated
  using ((select public.is_admin())) with check ((select public.is_admin()));
create policy vpf_featured_admin on public.featured_jobs for all to authenticated
  using ((select public.is_admin())) with check ((select public.is_admin()));
create policy vpf_settings_admin on public.settings for all to authenticated
  using ((select public.is_admin())) with check ((select public.is_admin()));

-- ---------- Storage: currículos privados, logos públicas ----------
insert into storage.buckets (id, name, public, file_size_limit, allowed_mime_types)
values
  ('resumes', 'resumes', false, 5242880, array['application/pdf']),
  ('company-logos', 'company-logos', true, 2097152, array['image/png', 'image/jpeg', 'image/webp'])
on conflict (id) do nothing;

-- currículo: o candidato só acessa a pasta com o próprio uid (ex.: <uid>/curriculo.pdf)
drop policy if exists vpf_resumes_owner_all on storage.objects;
create policy vpf_resumes_owner_all on storage.objects for all to authenticated
  using (bucket_id = 'resumes' and (storage.foldername(name))[1] = (select auth.uid())::text)
  with check (bucket_id = 'resumes' and (storage.foldername(name))[1] = (select auth.uid())::text);

drop policy if exists vpf_resumes_admin_read on storage.objects;
create policy vpf_resumes_admin_read on storage.objects for select to authenticated
  using (bucket_id = 'resumes' and (select public.is_admin()));

-- logos: leitura pública; escrita só na pasta da própria empresa (<company_id>/logo.png)
drop policy if exists vpf_logos_public_read on storage.objects;
create policy vpf_logos_public_read on storage.objects for select to anon, authenticated
  using (bucket_id = 'company-logos');

drop policy if exists vpf_logos_company_write on storage.objects;
create policy vpf_logos_company_write on storage.objects for insert to authenticated
  with check (
    bucket_id = 'company-logos'
    and (select public.owns_company(((storage.foldername(name))[1])::uuid))
  );
