/** Tipos das tabelas do domínio de vagas (espelham supabase/migrations/001_initial_schema.sql). */

export type UserRole = "candidate" | "company" | "admin";
export type CompanyStatus = "PENDENTE" | "APROVADA" | "VERIFIED" | "REJEITADA" | "SUSPENSA";
export type JobStatus = "PENDING" | "APPROVED" | "PAUSED" | "CLOSED" | "REJECTED" | "CHANGES_REQUESTED" | "SUSPENDED";
export type JobWorkModel = "PRESENCIAL" | "REMOTO" | "HIBRIDO";
export type JobContractType = "CLT" | "ESTAGIO" | "TEMPORARIO" | "PJ" | "AUTONOMO" | "APRENDIZ";
export type ApplicationStatus = "ENVIADA" | "EM_ANALISE" | "PRE_SELECIONADO" | "ENTREVISTA" | "APROVADO" | "REJEITADO";
export type ReportReason = "VAGA_FALSA" | "POSSIVEL_GOLPE" | "INFORMACAO_INCORRETA" | "CONTEUDO_INADEQUADO" | "EMPRESA_SUSPEITA" | "OUTRO";
export type ReportStatus = "ABERTA" | "EM_ANALISE" | "RESOLVIDA" | "ARQUIVADA";

export interface City {
  id: number;
  name: string;
  state: string;
  slug: string;
}

export interface JobCategory {
  id: number;
  name: string;
  slug: string;
}

export interface Company {
  id: string;
  trade_name: string;
  slug: string;
  city_id: number | null;
  logo_url: string | null;
  status: CompanyStatus;
  is_verified: boolean;
}

/** Linha pública da vaga, já com relações resolvidas pela consulta. */
export interface JobListItem {
  id: string;
  title: string;
  slug: string;
  city: Pick<City, "name" | "state"> | null;
  neighborhood: string | null;
  company: Pick<Company, "trade_name" | "logo_url" | "is_verified"> | null;
  category: Pick<JobCategory, "name" | "slug"> | null;
  contract_type: JobContractType;
  work_model: JobWorkModel;
  salary_min: number | null;
  salary_max: number | null;
  featured: boolean;
  published_at: string | null;
  deadline: string | null;
}

export interface JobDetail extends JobListItem {
  description: string;
  responsibilities: string | null;
  requirements: string | null;
  benefits: string | null;
  education_level: string | null;
  experience: string | null;
  positions: number;
  created_at: string;
  company_id: string;
}
