          -- 010: validade de 5 dias por vaga e exclusão pela empresa dona.
          -- Cada vaga aprovada expira 5 dias depois da publicação (expires_at). Vagas antigas aprovadas ganham 5 dias a partir de agora.
          alter table public.jobs add column if not exists expires_at timestamptz;
          
          update public.jobs
          set expires_at = greatest(now(), coalesce(published_at, now()) + interval '5 days')
          where status = 'APPROVED' and expires_at is null;
          
          create index if not exists jobs_expires_idx on public.jobs (expires_at);
          
          -- Vaga pública só enquanto estiver dentro da validade
          drop policy if exists vpf_jobs_public_read on public.jobs;
          create policy vpf_jobs_public_read on public.jobs for select to anon, authenticated
            using (
              status = 'APPROVED'
              and (deadline is null or deadline >= current_date)
              and (expires_at is null or expires_at > now())
              and exists (
                select 1 from public.companies c
                where c.id = jobs.company_id and c.status in ('APROVADA', 'VERIFIED')
              )
            );
          
          -- A empresa dona pode excluir a própria vaga com um clique
          drop policy if exists vpf_jobs_owner_delete on public.jobs;
          create policy vpf_jobs_owner_delete on public.jobs for delete to authenticated
            using ((select public.owns_company(company_id)));
