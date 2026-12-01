-- 006_contact_consent.sql
-- Autorização de contato por candidatura (LGPD): o candidato decide, vaga a vaga,
-- se a empresa pode ver seu nome e WhatsApp. O currículo continua privado.
-- Estritamente aditivo: uma coluna nova (com padrão "não autorizado") e uma função nova.

alter table public.applications
  add column if not exists contact_consent boolean not null default false;

-- Lista de candidaturas para a empresa dona da vaga (ou admin).
-- Nome e WhatsApp só aparecem quando o candidato autorizou nesta candidatura.
-- Nunca retorna e-mail, telefone, endereço ou currículo.
create or replace function public.company_applications(p_company_id uuid)
returns table (
  id uuid,
  job_id uuid,
  job_title text,
  status text,
  created_at timestamptz,
  contact_consent boolean,
  candidate_name text,
  candidate_whatsapp text
)
language plpgsql
stable
security definer
set search_path = ''
as $$
begin
  if not (public.owns_company(p_company_id) or public.is_admin()) then
    raise exception 'Sem permissão para ver as candidaturas desta empresa';
  end if;

  return query
    select
      a.id,
      a.job_id,
      j.title,
      a.status,
      a.created_at,
      a.contact_consent,
      case when a.contact_consent then p.full_name else null end,
      case when a.contact_consent then p.whatsapp else null end
    from public.applications a
    join public.jobs j on j.id = a.job_id
    join public.profiles p on p.id = a.candidate_id
    where a.company_id = p_company_id
    order by a.created_at desc;
end;
$$;

grant execute on function public.company_applications(uuid) to authenticated;
