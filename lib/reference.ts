/**
 * Listas iniciais de cidades e categorias. Os slugs são os mesmos do seed
 * (supabase/migrations/003_seed_reference_data.sql). O administrador pode
 * acrescentar novas no banco; a interface usa estas listas como base segura.
 */
export const CITY_OPTIONS = [
  { slug: "porto-franco", name: "Porto Franco" },
  { slug: "estreito", name: "Estreito" },
  { slug: "imperatriz", name: "Imperatriz" },
  { slug: "lajeado-novo", name: "Lajeado Novo" },
  { slug: "carolina", name: "Carolina" },
  { slug: "grajau", name: "Grajaú" },
  { slug: "campestre", name: "Campestre" },
] as const;

export const CATEGORY_OPTIONS = [
  { slug: "administrativo", name: "Administrativo" },
  { slug: "comercial-e-vendas", name: "Comercial e Vendas" },
  { slug: "construcao", name: "Construção" },
  { slug: "saude", name: "Saúde" },
  { slug: "educacao", name: "Educação" },
  { slug: "transporte", name: "Transporte" },
  { slug: "industria", name: "Indústria" },
  { slug: "servicos", name: "Serviços" },
  { slug: "tecnologia", name: "Tecnologia" },
  { slug: "marketing", name: "Marketing" },
  { slug: "financeiro", name: "Financeiro" },
  { slug: "recursos-humanos", name: "Recursos Humanos" },
  { slug: "agronegocio", name: "Agronegócio" },
  { slug: "logistica", name: "Logística" },
  { slug: "restaurante-e-alimentacao", name: "Restaurante e Alimentação" },
  { slug: "outros", name: "Outros" },
] as const;
