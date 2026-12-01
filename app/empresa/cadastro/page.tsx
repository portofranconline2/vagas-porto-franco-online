import type { Metadata } from "next";
import { registerCompanyAction } from "@/app/empresa/actions";
import { requireRole } from "@/lib/session";
import { createSupabaseServerClient } from "@/lib/supabase/server";

export const metadata: Metadata = {
  title: "Cadastro de empresa",
  description: "Cadastre sua empresa no Vagas Porto Franco Online e publique vagas em Porto Franco e região.",
  alternates: { canonical: "/empresa/cadastro" },
};

export const dynamic = "force-dynamic";

const ERROS: Record<string, string> = {
  "razao-social": "Informe a razão social.",
  "nome-fantasia": "Informe o nome fantasia.",
  cnpj: "CNPJ inválido. Informe os 14 números.",
  cidade: "Escolha a cidade.",
  responsavel: "Informe o nome do responsável.",
  "ja-tem-empresa": "Esta conta já tem uma empresa cadastrada.",
  servico: "Serviço indisponível no momento.",
  "nao-foi-possivel": "Não foi possível cadastrar agora. Tente novamente.",
};

const field = "h-12 w-full rounded-xl border border-slate-200 bg-white px-4 text-base text-ink focus:border-brand-blue";
const label = "text-xs font-semibold uppercase tracking-wide text-muted";

export default async function EmpresaCadastroPage({ searchParams }: { searchParams: Promise<{ erro?: string }> }) {
  await requireRole("/empresa/cadastro", ["candidate", "company"]);
  const { erro } = await searchParams;
  const supabase = await createSupabaseServerClient();
  const { data: cities } = supabase ? await supabase.from("cities").select("id, name, state").order("name") : { data: [] };
  const msg = erro ? ERROS[erro] ?? erro : undefined;

  return (
    <div className="mx-auto flex max-w-2xl flex-col gap-6 rounded-2xl bg-white p-6 shadow-sm ring-1 ring-slate-200 sm:p-8">
      <div>
        <h1 className="text-2xl font-extrabold text-ink">Cadastrar empresa</h1>
        <p className="mt-1 text-sm text-muted">Depois do cadastro, a equipe analisa os dados. Só as vagas de empresas aprovadas aparecem no site.</p>
      </div>

      {msg && <p role="alert" className="rounded-lg bg-red-50 px-4 py-3 text-sm font-medium text-red-900">{msg}</p>}

      <form action={registerCompanyAction} className="grid gap-4 sm:grid-cols-2">
        <div className="flex flex-col gap-1.5 sm:col-span-2"><label className={label} htmlFor="legal_name">Razão social</label>
          <input id="legal_name" name="legal_name" required maxLength={150} className={field} /></div>
        <div className="flex flex-col gap-1.5 sm:col-span-2"><label className={label} htmlFor="trade_name">Nome fantasia</label>
          <input id="trade_name" name="trade_name" required maxLength={120} className={field} /></div>
        <div className="flex flex-col gap-1.5"><label className={label} htmlFor="cnpj">CNPJ (só números)</label>
          <input id="cnpj" name="cnpj" required inputMode="numeric" maxLength={18} className={field} /></div>
        <div className="flex flex-col gap-1.5"><label className={label} htmlFor="city_id">Cidade</label>
          <select id="city_id" name="city_id" required className={field}>
            <option value="">Escolha</option>
            {(cities ?? []).map((c) => <option key={c.id} value={c.id}>{c.name} - {c.state}</option>)}
          </select></div>
        <div className="flex flex-col gap-1.5"><label className={label} htmlFor="responsible_name">Responsável</label>
          <input id="responsible_name" name="responsible_name" required maxLength={120} className={field} /></div>
        <div className="flex flex-col gap-1.5"><label className={label} htmlFor="responsible_role">Cargo do responsável</label>
          <input id="responsible_role" name="responsible_role" maxLength={80} className={field} /></div>
        <button type="submit" className="h-12 rounded-xl bg-brand-blue text-base font-bold text-white hover:bg-brand-blue-dark sm:col-span-2">Enviar para análise</button>
      </form>
    </div>
  );
}
