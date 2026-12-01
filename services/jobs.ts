import { createClient } from "@supabase/supabase-js";
import { getSupabaseConfig } from "@/lib/env";
import { PAGE_SIZE, escapeLike, type JobSearchFilters } from "@/lib/search";
import type { JobDetail, JobListItem } from "@/types/database";

/**
 * Consultas públicas de vagas. Usam a chave pública: o RLS do banco
 * já restringe o resultado a vagas aprovadas, dentro do prazo, de empresas aprovadas.
 */

/** Colunas da listagem. `!inner` só é usado quando há filtro por cidade/categoria (join obrigatório). */
function listColumns(opts: { city?: boolean; category?: boolean } = {}): string {
  return `
  id, title, slug, neighborhood, contract_type, work_model, salary_min, salary_max,
  featured, published_at, deadline,
  city:cities${opts.city ? "!inner" : ""}(name, state, slug),
  company:companies(trade_name, logo_url, is_verified),
  category:job_categories${opts.category ? "!inner" : ""}(name, slug)
`;
}

const DETAIL_COLUMNS = `${listColumns()},
  description, responsibilities, requirements, benefits, education_level, experience,
  positions, created_at, company_id
`;

function publicClient() {
  const config = getSupabaseConfig();
  if (!config) return null;
  return createClient(config.url, config.anonKey, {
    auth: { persistSession: false, autoRefreshToken: false },
  });
}

export interface JobListResult {
  items: JobListItem[];
  total: number;
  configured: boolean;
}

export async function searchJobs(filters: JobSearchFilters): Promise<JobListResult> {
  const client = publicClient();
  if (!client) return { items: [], total: 0, configured: false };

  let query = client
    .from("jobs")
    .select(listColumns({ city: Boolean(filters.city), category: Boolean(filters.category) }), { count: "exact" });

  if (filters.q) {
    const term = escapeLike(filters.q);
    query = query.or(`title.ilike.%${term}%,description.ilike.%${term}%`);
  }
  if (filters.city) query = query.eq("city.slug", filters.city);
  if (filters.category) query = query.eq("category.slug", filters.category);
  if (filters.contract) query = query.eq("contract_type", filters.contract);
  if (filters.workModel) query = query.eq("work_model", filters.workModel);
  if (filters.salaryMin) query = query.gte("salary_max", filters.salaryMin);
  if (filters.education) query = query.ilike("education_level", `%${escapeLike(filters.education)}%`);
  if (filters.experience) query = query.ilike("experience", `%${escapeLike(filters.experience)}%`);
  if (filters.posted) {
    const since = new Date(Date.now() - Number(filters.posted) * 86_400_000).toISOString();
    query = query.gte("published_at", since);
  }

  if (filters.sort === "salary") {
    query = query.order("salary_max", { ascending: false, nullsFirst: false });
  } else if (filters.sort === "featured") {
    query = query.order("featured", { ascending: false }).order("published_at", { ascending: false });
  } else {
    query = query.order("published_at", { ascending: false, nullsFirst: false });
  }

  const from = (filters.page - 1) * PAGE_SIZE;
  const { data, error, count } = await query.range(from, from + PAGE_SIZE - 1);
  if (error) {
    console.error("[vagas] falha na busca:", error.message);
    return { items: [], total: 0, configured: true };
  }
  return { items: (data ?? []) as unknown as JobListItem[], total: count ?? 0, configured: true };
}

export async function getJobBySlug(slug: string): Promise<JobDetail | null> {
  const client = publicClient();
  if (!client) return null;
  const { data, error } = await client.from("jobs").select(DETAIL_COLUMNS).eq("slug", slug).maybeSingle();
  if (error) {
    console.error("[vagas] falha ao carregar vaga:", error.message);
    return null;
  }
  return (data as unknown as JobDetail) ?? null;
}

export async function getFeaturedJobs(limit = 4): Promise<JobListItem[]> {
  const client = publicClient();
  if (!client) return [];
  const { data } = await client
    .from("jobs")
    .select(listColumns())
    .eq("featured", true)
    .order("published_at", { ascending: false })
    .limit(limit);
  return (data ?? []) as unknown as JobListItem[];
}

export interface PublicStats {
  jobs: number;
  companies: number;
  candidates: number;
  applications: number;
}

/** Contadores reais via RPC pública. Retorna zeros se não houver dados ou ambiente não configurado. */
export async function getPublicStats(): Promise<PublicStats> {
  const zero: PublicStats = { jobs: 0, companies: 0, candidates: 0, applications: 0 };
  const client = publicClient();
  if (!client) return zero;
  const { data, error } = await client.rpc("public_stats");
  if (error || !data) return zero;
  const row = data as Partial<PublicStats>;
  return {
    jobs: row.jobs ?? 0,
    companies: row.companies ?? 0,
    candidates: row.candidates ?? 0,
    applications: row.applications ?? 0,
  };
}
