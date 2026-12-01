import { CATEGORY_OPTIONS, CITY_OPTIONS } from "@/lib/reference";
import { cleanText } from "@/lib/validate";

export const CONTRACTS = ["CLT", "ESTAGIO", "TEMPORARIO", "PJ", "AUTONOMO", "APRENDIZ"] as const;
export const WORK_MODELS = ["PRESENCIAL", "REMOTO", "HIBRIDO"] as const;

export interface JobInput {
  title: string;
  categorySlug: string;
  citySlug: string;
  neighborhood: string;
  contract: (typeof CONTRACTS)[number];
  workModel: (typeof WORK_MODELS)[number];
  salaryMin: number | null;
  salaryMax: number | null;
  positions: number;
  deadline: string | null;
  description: string;
  responsibilities: string;
  requirements: string;
  benefits: string;
  educationLevel: string;
  experience: string;
}

export type JobParseResult = { ok: true; data: JobInput } | { ok: false; error: string };

function money(value: unknown): number | null | "invalid" {
  if (typeof value !== "string" || value.trim() === "") return null;
  const n = Number(value.replace(",", "."));
  if (!Number.isFinite(n) || n < 0 || n > 1_000_000) return "invalid";
  return Math.round(n * 100) / 100;
}

/** Valida o formulário de vaga no servidor. Nada é gravado se houver erro. */
export function parseJobForm(form: FormData, today = new Date()): JobParseResult {
  const get = (name: string) => (typeof form.get(name) === "string" ? (form.get(name) as string) : "");

  const title = cleanText(get("title"), 120);
  if (title.length < 3) return { ok: false, error: "Informe o título da vaga (mínimo 3 letras)." };

  const categorySlug = get("categoria");
  if (!CATEGORY_OPTIONS.some((c) => c.slug === categorySlug)) return { ok: false, error: "Escolha uma categoria." };

  const citySlug = get("cidade");
  if (!CITY_OPTIONS.some((c) => c.slug === citySlug)) return { ok: false, error: "Escolha uma cidade." };

  const contract = get("contratacao") as JobInput["contract"];
  if (!(CONTRACTS as readonly string[]).includes(contract)) return { ok: false, error: "Escolha o tipo de contratação." };

  const workModel = get("modalidade") as JobInput["workModel"];
  if (!(WORK_MODELS as readonly string[]).includes(workModel)) return { ok: false, error: "Escolha a modalidade." };

  const salaryMin = money(get("salario_min"));
  const salaryMax = money(get("salario_max"));
  if (salaryMin === "invalid" || salaryMax === "invalid") return { ok: false, error: "Salário inválido." };
  if (salaryMin !== null && salaryMax !== null && salaryMin > salaryMax) {
    return { ok: false, error: "O salário mínimo não pode ser maior que o máximo." };
  }

  const positions = Number.parseInt(get("vagas"), 10);
  if (!Number.isFinite(positions) || positions < 1 || positions > 999) return { ok: false, error: "Número de vagas entre 1 e 999." };

  let deadline: string | null = null;
  const rawDeadline = get("prazo");
  if (rawDeadline) {
    if (!/^\d{4}-\d{2}-\d{2}$/.test(rawDeadline)) return { ok: false, error: "Prazo inválido." };
    const todayIso = today.toISOString().slice(0, 10);
    if (rawDeadline < todayIso) return { ok: false, error: "O prazo não pode ser no passado." };
    deadline = rawDeadline;
  }

  const description = cleanText(get("descricao"), 8000);
  if (description.length < 20) return { ok: false, error: "A descrição precisa ter pelo menos 20 caracteres." };

  return {
    ok: true,
    data: {
      title,
      categorySlug,
      citySlug,
      neighborhood: cleanText(get("bairro"), 80),
      contract,
      workModel,
      salaryMin,
      salaryMax,
      positions,
      deadline,
      description,
      responsibilities: cleanText(get("responsabilidades"), 4000),
      requirements: cleanText(get("requisitos"), 4000),
      benefits: cleanText(get("beneficios"), 2000),
      educationLevel: cleanText(get("escolaridade"), 80),
      experience: cleanText(get("experiencia"), 80),
    },
  };
}
