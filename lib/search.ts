import type { JobContractType, JobWorkModel } from "@/types/database";

export const PAGE_SIZE = 12;

export const CONTRACT_OPTIONS: { value: JobContractType; label: string }[] = [
  { value: "CLT", label: "CLT" },
  { value: "ESTAGIO", label: "Estágio" },
  { value: "TEMPORARIO", label: "Temporário" },
  { value: "PJ", label: "PJ" },
  { value: "AUTONOMO", label: "Autônomo" },
  { value: "APRENDIZ", label: "Aprendiz" },
];

export const WORK_MODEL_OPTIONS: { value: JobWorkModel; label: string }[] = [
  { value: "PRESENCIAL", label: "Presencial" },
  { value: "HIBRIDO", label: "Híbrido" },
  { value: "REMOTO", label: "Remoto" },
];

export const SORT_OPTIONS = [
  { value: "recent", label: "Mais recentes" },
  { value: "featured", label: "Mais relevantes" },
  { value: "salary", label: "Maior salário" },
] as const;

export const DATE_OPTIONS = [
  { value: "", label: "Qualquer data" },
  { value: "7", label: "Últimos 7 dias" },
  { value: "30", label: "Últimos 30 dias" },
] as const;

export type SortKey = (typeof SORT_OPTIONS)[number]["value"];

export interface JobSearchFilters {
  q: string;
  city: string;
  category: string;
  contract: JobContractType | "";
  workModel: JobWorkModel | "";
  salaryMin: number | null;
  education: string;
  experience: string;
  posted: "" | "7" | "30";
  sort: SortKey;
  page: number;
}

type RawParams = Record<string, string | string[] | undefined>;

function first(value: string | string[] | undefined): string {
  if (Array.isArray(value)) return value[0] ?? "";
  return value ?? "";
}

/** Remove caracteres de controle e limita o tamanho de textos vindos da URL. */
export function cleanText(value: string, max = 80): string {
  return value.replace(/[\u0000-\u001f\u007f]/g, " ").replace(/\s+/g, " ").trim().slice(0, max);
}

/** Converte e valida os parâmetros da URL. Valores inválidos viram o padrão seguro. */
export function parseJobFilters(params: RawParams): JobSearchFilters {
  const contractValues = CONTRACT_OPTIONS.map((o) => o.value);
  const workValues = WORK_MODEL_OPTIONS.map((o) => o.value);
  const sortValues = SORT_OPTIONS.map((o) => o.value) as string[];
  const postedValues = ["", "7", "30"];

  const contract = first(params.contrato) as JobContractType;
  const workModel = first(params.modalidade) as JobWorkModel;
  const sort = first(params.ordem);
  const posted = first(params.data);
  const salary = Number.parseInt(first(params.salario), 10);
  const page = Number.parseInt(first(params.pagina), 10);

  return {
    q: cleanText(first(params.q)),
    city: cleanText(first(params.cidade), 60),
    category: cleanText(first(params.categoria), 60),
    contract: contractValues.includes(contract) ? contract : "",
    workModel: workValues.includes(workModel) ? workModel : "",
    salaryMin: Number.isFinite(salary) && salary > 0 && salary <= 1_000_000 ? salary : null,
    education: cleanText(first(params.escolaridade), 60),
    experience: cleanText(first(params.experiencia), 60),
    posted: postedValues.includes(posted) ? (posted as "" | "7" | "30") : "",
    sort: (sortValues.includes(sort) ? sort : "recent") as SortKey,
    page: Number.isFinite(page) && page > 0 && page <= 10_000 ? page : 1,
  };
}

/** Escapa curingas do ILIKE para que a busca seja literal. */
export function escapeLike(value: string): string {
  return value.replace(/[\\%_]/g, (c) => `\\${c}`);
}

/** Monta a query string preservando apenas filtros preenchidos. */
export function buildJobsQuery(filters: Partial<JobSearchFilters>): string {
  const map: [keyof JobSearchFilters, string][] = [
    ["q", "q"], ["city", "cidade"], ["category", "categoria"], ["contract", "contrato"],
    ["workModel", "modalidade"], ["salaryMin", "salario"], ["education", "escolaridade"],
    ["experience", "experiencia"], ["posted", "data"], ["sort", "ordem"], ["page", "pagina"],
  ];
  const sp = new URLSearchParams();
  for (const [key, param] of map) {
    const value = filters[key];
    if (value === undefined || value === null || value === "" || value === "recent" || value === 1) continue;
    sp.set(param, String(value));
  }
  const qs = sp.toString();
  return qs ? `/vagas?${qs}` : "/vagas";
}
