import { slugify } from "@/lib/format";
import { parseJobForm } from "@/lib/job-form";
import { guard } from "@/lib/session";
import { getBrowserSupabase } from "@/lib/supabase/browser";
import { cleanText } from "@/lib/validate";

function text(form: FormData, name: string): string {
  const v = form.get(name);
  return typeof v === "string" ? v : "";
}

function shortSuffix(): string {
  return Math.random().toString(36).slice(2, 8);
}

/** Cadastra a empresa do usuário logado. Devolve o caminho da próxima tela. */
export async function registerCompanyAction(formData: FormData): Promise<string> {
  const g = await guard("/empresa/cadastro/", ["candidate", "company"]);
  if ("go" in g) return g.go;

  const legalName = cleanText(text(formData, "legal_name"), 150);
  const tradeName = cleanText(text(formData, "trade_name"), 120);
  const cnpj = text(formData, "cnpj").replace(/\D/g, "");
  const cityId = Number.parseInt(text(formData, "city_id"), 10);
  const responsible = cleanText(text(formData, "responsible_name"), 120);
  const responsibleRole = cleanText(text(formData, "responsible_role"), 80);

  if (legalName.length < 3) return "/empresa/cadastro/?erro=razao-social";
  if (tradeName.length < 2) return "/empresa/cadastro/?erro=nome-fantasia";
  if (!/^\d{14}$/.test(cnpj)) return "/empresa/cadastro/?erro=cnpj";
  if (!Number.isFinite(cityId)) return "/empresa/cadastro/?erro=cidade";
  if (responsible.length < 3) return "/empresa/cadastro/?erro=responsavel";

  const supabase = getBrowserSupabase();
  if (!supabase) return "/empresa/cadastro/?erro=servico";

  const slug = `${slugify(tradeName) || "empresa"}-${shortSuffix()}`;
  const { error } = await supabase.rpc("register_company", {
    p_legal_name: legalName,
    p_trade_name: tradeName,
    p_slug: slug,
    p_cnpj: cnpj,
    p_city_id: cityId,
    p_responsible_name: responsible,
    p_responsible_role: responsibleRole,
  });
  if (error) {
    const motivo = error.message.includes("já possui") ? "ja-tem-empresa" : "nao-foi-possivel";
    return `/empresa/cadastro/?erro=${motivo}`;
  }

  return "/empresa/?ok=cadastro";
}

/** Envia uma vaga para aprovação. Devolve o caminho da próxima tela. */
export async function createJobAction(formData: FormData): Promise<string> {
  const g = await guard("/empresa/vagas/nova/", ["company"]);
  if ("go" in g) return g.go;

  const parsed = parseJobForm(formData);
  if (!parsed.ok) return `/empresa/vagas/nova/?erro=${encodeURIComponent(parsed.error)}`;
  const job = parsed.data;

  const supabase = getBrowserSupabase();
  if (!supabase) return "/empresa/vagas/nova/?erro=servico";

  const { data: company } = await supabase.from("companies").select("id").maybeSingle();
  if (!company) return "/empresa/cadastro/";

  const [{ data: category }, { data: city }] = await Promise.all([
    supabase.from("job_categories").select("id").eq("slug", job.categorySlug).maybeSingle(),
    supabase.from("cities").select("id").eq("slug", job.citySlug).maybeSingle(),
  ]);
  if (!category || !city) return "/empresa/vagas/nova/?erro=cadastro-incompleto";

  const { error } = await supabase.from("jobs").insert({
    company_id: company.id,
    category_id: category.id,
    city_id: city.id,
    title: job.title,
    slug: `${slugify(job.title) || "vaga"}-${shortSuffix()}`,
    neighborhood: job.neighborhood || null,
    contract_type: job.contract,
    work_model: job.workModel,
    salary_min: job.salaryMin,
    salary_max: job.salaryMax,
    positions: job.positions,
    deadline: job.deadline,
    description: job.description,
    responsibilities: job.responsibilities || null,
    requirements: job.requirements || null,
    benefits: job.benefits || null,
    education_level: job.educationLevel || null,
    experience: job.experience || null,
    status: "PENDING",
  });
  if (error) return `/empresa/vagas/nova/?erro=${encodeURIComponent(error.message)}`;

  return "/empresa/?ok=vaga";
}

const UUID_VAGA = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;

/** Exclui uma vaga da própria empresa. Devolve "" em caso de sucesso, ou a mensagem de erro. */
export async function excluirVagaAction(id: string): Promise<string> {
  if (!UUID_VAGA.test(id)) return "Vaga inválida.";
  const supabase = getBrowserSupabase();
  if (!supabase) return "Serviço indisponível no momento.";
  const { error } = await supabase.from("jobs").delete().eq("id", id);
  return error ? "Não foi possível excluir a vaga. Tente de novo." : "";
}
