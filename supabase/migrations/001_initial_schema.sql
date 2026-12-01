-- 001_initial_schema.sql
-- Domínio do portal Vagas Porto Franco Online.
-- Não altera nem remove tabelas existentes do projeto Supabase (ex.: perfis, app_docs).
-- Idempotente: pode ser executada mais de uma vez.

-- gen_random_uuid() é nativo do Postgres 13+ (não precisa de extensão).

-- ---------- Perfis (1 por usuário autenticado) ----------
create table if not exists public.profiles (
  id uuid primary key references auth.users (id) on delete cascade,
  role text not null default 'candidate' check (role in ('candidate', 'company', 'admin')),
  full_name text not null default '',
  phone text,
  whatsapp text,
  city_id integer,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

-- ---------- Cidades e categorias (administráveis) ----------
create table if not exists public.cities (
  id serial primary key,
  name text not null,
  state char(2) not null default 'MA',
  slug text not null unique,
  created_at timestamptz not null default now()
);

create table if not exists public.job_categories (
  id serial primary key,
  name text not null,
  slug text not null unique,
  created_at timestamptz not null default now()
);

-- ---------- Empresas ----------
create table if not exists public.companies (
  id uuid primary key default gen_random_uuid(),
  owner_id uuid references public.profiles (id) on delete set null,
  legal_name text not null,
  trade_name text not null,
  slug text not null unique,
  cnpj text unique,
  email text,
  phone text,
  whatsapp text,
  city_id integer references public.cities (id),
  address text,
  instagram text,
  website text,
  description text,
  logo_url text,
  responsible_name text,
  responsible_role text,
  status text not null default 'PENDENTE' check (status in ('PENDENTE', 'APROVADA', 'VERIFIED', 'REJEITADA', 'SUSPENSA')),
  is_verified boolean not null default false,
  featured boolean not null default false,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create table if not exists public.company_documents (
  id uuid primary key default gen_random_uuid(),
  company_id uuid not null references public.companies (id) on delete cascade,
  kind text not null,
  file_path text not null,
  created_at timestamptz not null default now()
);

-- ---------- Currículo e perfil do candidato ----------
create table if not exists public.candidate_profiles (
  profile_id uuid primary key references public.profiles (id) on delete cascade,
  photo_url text,
  professional_summary text,
  resume_path text,
  resume_size_bytes integer check (resume_size_bytes is null or resume_size_bytes <= 5242880),
  updated_at timestamptz not null default now()
);

create table if not exists public.candidate_experiences (
  id uuid primary key default gen_random_uuid(),
  profile_id uuid not null references public.profiles (id) on delete cascade,
  company_name text not null,
  role_title text not null,
  started_on date,
  ended_on date,
  description text,
  created_at timestamptz not null default now()
);

create table if not exists public.candidate_education (
  id uuid primary key default gen_random_uuid(),
  profile_id uuid not null references public.profiles (id) on delete cascade,
  institution text not null,
  course text not null,
  level text,
  ended_on date,
  created_at timestamptz not null default now()
);

create table if not exists public.candidate_skills (
  id uuid primary key default gen_random_uuid(),
  profile_id uuid not null references public.profiles (id) on delete cascade,
  name text not null,
  created_at timestamptz not null default now(),
  unique (profile_id, name)
);

-- ---------- Vagas ----------
create table if not exists public.jobs (
  id uuid primary key default gen_random_uuid(),
  company_id uuid not null references public.companies (id) on delete cascade,
  category_id integer references public.job_categories (id),
  city_id integer references public.cities (id),
  title text not null check (char_length(title) between 3 and 120),
  slug text not null unique,
  neighborhood text,
  contract_type text not null default 'CLT' check (contract_type in ('CLT', 'ESTAGIO', 'TEMPORARIO', 'PJ', 'AUTONOMO', 'APRENDIZ')),
  work_model text not null default 'PRESENCIAL' check (work_model in ('PRESENCIAL', 'REMOTO', 'HIBRIDO')),
  salary_min numeric(10, 2) check (salary_min is null or salary_min >= 0),
  salary_max numeric(10, 2) check (salary_max is null or salary_max >= 0),
  benefits text,
  education_level text,
  experience text,
  description text not null check (char_length(description) between 20 and 8000),
  responsibilities text,
  requirements text,
  positions integer not null default 1 check (positions between 1 and 999),
  deadline date,
  status text not null default 'PENDING' check (status in ('PENDING', 'APPROVED', 'PAUSED', 'CLOSED', 'REJECTED', 'CHANGES_REQUESTED', 'SUSPENDED')),
  rejection_reason text,
  featured boolean not null default false,
  published_at timestamptz,
  views_count integer not null default 0,
  created_by uuid references public.profiles (id) on delete set null,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  constraint jobs_salary_order check (salary_min is null or salary_max is null or salary_min <= salary_max)
);

create index if not exists jobs_public_idx on public.jobs (status, published_at desc);
create index if not exists jobs_company_idx on public.jobs (company_id);
create index if not exists jobs_city_idx on public.jobs (city_id);
create index if not exists jobs_category_idx on public.jobs (category_id);

-- ---------- Candidaturas ----------
create table if not exists public.applications (
  id uuid primary key default gen_random_uuid(),
  job_id uuid not null references public.jobs (id) on delete cascade,
  candidate_id uuid not null references public.profiles (id) on delete cascade,
  company_id uuid not null references public.companies (id) on delete cascade,
  resume_path text,
  message text check (message is null or char_length(message) <= 1000),
  status text not null default 'ENVIADA' check (status in ('ENVIADA', 'EM_ANALISE', 'PRE_SELECIONADO', 'ENTREVISTA', 'APROVADO', 'REJEITADO')),
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  -- impede candidatura duplicada para a mesma vaga
  constraint applications_unique_per_job unique (job_id, candidate_id)
);

create index if not exists applications_candidate_idx on public.applications (candidate_id, created_at desc);
create index if not exists applications_company_idx on public.applications (company_id, created_at desc);

create table if not exists public.saved_jobs (
  profile_id uuid not null references public.profiles (id) on delete cascade,
  job_id uuid not null references public.jobs (id) on delete cascade,
  created_at timestamptz not null default now(),
  primary key (profile_id, job_id)
);

-- ---------- Notificações, denúncias, auditoria, destaques, configurações ----------
create table if not exists public.notifications (
  id uuid primary key default gen_random_uuid(),
  profile_id uuid not null references public.profiles (id) on delete cascade,
  kind text not null,
  title text not null,
  body text,
  read_at timestamptz,
  created_at timestamptz not null default now()
);

create table if not exists public.reports (
  id uuid primary key default gen_random_uuid(),
  job_id uuid not null references public.jobs (id) on delete cascade,
  reporter_id uuid references public.profiles (id) on delete set null,
  reason text not null check (reason in ('VAGA_FALSA', 'POSSIVEL_GOLPE', 'INFORMACAO_INCORRETA', 'CONTEUDO_INADEQUADO', 'EMPRESA_SUSPEITA', 'OUTRO')),
  details text check (details is null or char_length(details) <= 1000),
  status text not null default 'ABERTA' check (status in ('ABERTA', 'EM_ANALISE', 'RESOLVIDA', 'ARQUIVADA')),
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create table if not exists public.admin_actions (
  id uuid primary key default gen_random_uuid(),
  admin_id uuid references public.profiles (id) on delete set null,
  action text not null,
  target_table text not null,
  target_id text not null,
  details jsonb not null default '{}'::jsonb,
  created_at timestamptz not null default now()
);

create table if not exists public.featured_jobs (
  id uuid primary key default gen_random_uuid(),
  job_id uuid not null references public.jobs (id) on delete cascade,
  starts_at timestamptz not null default now(),
  ends_at timestamptz,
  priority integer not null default 0,
  created_at timestamptz not null default now()
);

create table if not exists public.settings (
  key text primary key,
  value jsonb not null default '{}'::jsonb,
  updated_at timestamptz not null default now()
);

-- Atualiza updated_at automaticamente
create or replace function public.set_updated_at()
returns trigger
language plpgsql
set search_path = ''
as $$
begin
  new.updated_at = now();
  return new;
end;
$$;

do $$
declare t text;
begin
  foreach t in array array['profiles', 'companies', 'jobs', 'applications', 'reports', 'candidate_profiles']
  loop
    execute format('drop trigger if exists trg_%1$s_updated_at on public.%1$s', t);
    execute format('create trigger trg_%1$s_updated_at before update on public.%1$s for each row execute function public.set_updated_at()', t);
  end loop;
end $$;
