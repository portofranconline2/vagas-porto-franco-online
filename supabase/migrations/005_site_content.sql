-- 005_site_content.sql
-- Conteúdo editável pelo administrador: textos, cores, fotos e destaque da marca.
-- Estritamente aditivo: cria apenas políticas, um bucket novo e linhas com prefixo "site.".
-- Não altera nenhum objeto existente.

-- Leitura pública SOMENTE das chaves "site.*" (o restante da tabela settings continua privado).
drop policy if exists vpf_settings_public_read on public.settings;
create policy vpf_settings_public_read on public.settings
  for select to anon, authenticated
  using (key like 'site.%');

-- Bucket público para imagens do site (fotos, logo, banner). Escrita somente por admin.
insert into storage.buckets (id, name, public, file_size_limit, allowed_mime_types)
values ('site-media', 'site-media', true, 5242880, array['image/png', 'image/jpeg', 'image/webp'])
on conflict (id) do nothing;

drop policy if exists vpf_site_media_read on storage.objects;
create policy vpf_site_media_read on storage.objects for select to anon, authenticated
  using (bucket_id = 'site-media');

drop policy if exists vpf_site_media_admin_write on storage.objects;
create policy vpf_site_media_admin_write on storage.objects for all to authenticated
  using (bucket_id = 'site-media' and (select public.is_admin()))
  with check (bucket_id = 'site-media' and (select public.is_admin()));

-- Conteúdo inicial (valores padrão editáveis). Só insere se ainda não existir.
insert into public.settings (key, value) values
  ('site.theme', '{"brand": "#0479a6", "brandDark": "#035a7c", "accent": "#00d48a", "ink": "#0b2a3c", "surface": "#f5f9fb"}'::jsonb),
  ('site.hero', '{"eyebrow": "Porto Franco e região", "title": "Encontre seu próximo emprego", "subtitle": "Vagas de emprego de Porto Franco e região.", "imageUrl": ""}'::jsonb),
  ('site.brand', '{"enabled": true, "title": "Porto Franco Online", "handle": "@portofranco.online", "url": "https://www.instagram.com/portofranco.online/", "text": "Conheça o Porto Franco Online: notícias, serviços e oportunidades da nossa região.", "logoUrl": "/brand/logo-oficial.png"}'::jsonb),
  ('site.highlight', '{"enabled": true, "title": "Divulgue sua vaga em destaque", "text": "Vagas em destaque aparecem primeiro para milhares de moradores da região.", "ctaLabel": "Falar com a equipe", "ctaUrl": "https://www.instagram.com/portofranco.online/"}'::jsonb)
on conflict (key) do nothing;
