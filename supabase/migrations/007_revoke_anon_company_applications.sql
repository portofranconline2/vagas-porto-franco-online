-- 007: remove o acesso anônimo à função que expõe nome e WhatsApp de candidatos.
-- O Postgres concede EXECUTE a PUBLIC por padrão, o que inclui o papel anon.
-- A função continua acessível apenas para usuários autenticados (grant da 006),
-- e a própria função já valida se o chamador é dono da empresa ou admin.

revoke execute on function public.company_applications(uuid) from public;
revoke execute on function public.company_applications(uuid) from anon;

grant execute on function public.company_applications(uuid) to authenticated;
