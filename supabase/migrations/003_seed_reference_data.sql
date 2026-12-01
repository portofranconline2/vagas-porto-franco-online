-- 003_seed_reference_data.sql
-- Dados de referência reais (cidades e categorias iniciais). Não são dados de exemplo de vagas.
-- O administrador pode incluir novas cidades e categorias pelo painel.
-- Idempotente.

insert into public.cities (name, state, slug) values
  ('Porto Franco', 'MA', 'porto-franco'),
  ('Estreito', 'MA', 'estreito'),
  ('Imperatriz', 'MA', 'imperatriz'),
  ('Lajeado Novo', 'MA', 'lajeado-novo'),
  ('Carolina', 'MA', 'carolina'),
  ('Grajaú', 'MA', 'grajau'),
  ('Campestre', 'MA', 'campestre')
on conflict (slug) do nothing;

insert into public.job_categories (name, slug) values
  ('Administrativo', 'administrativo'),
  ('Comercial e Vendas', 'comercial-e-vendas'),
  ('Construção', 'construcao'),
  ('Saúde', 'saude'),
  ('Educação', 'educacao'),
  ('Transporte', 'transporte'),
  ('Indústria', 'industria'),
  ('Serviços', 'servicos'),
  ('Tecnologia', 'tecnologia'),
  ('Marketing', 'marketing'),
  ('Financeiro', 'financeiro'),
  ('Recursos Humanos', 'recursos-humanos'),
  ('Agronegócio', 'agronegocio'),
  ('Logística', 'logistica'),
  ('Restaurante e Alimentação', 'restaurante-e-alimentacao'),
  ('Outros', 'outros')
on conflict (slug) do nothing;

insert into public.settings (key, value) values
  ('site', '{"name": "Vagas Porto Franco Online", "region": "Porto Franco e região"}'::jsonb)
on conflict (key) do nothing;
