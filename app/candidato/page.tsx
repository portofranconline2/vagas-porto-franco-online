import Link from "next/link";
import { updateProfileAction, uploadResumeAction } from "@/app/candidato/actions";
import { formatDate } from "@/lib/format";
import { requireRole } from "@/lib/session";
import { createSupabaseServerClient } from "@/lib/supabase/server";

export const dynamic = "force-dynamic";

const STATUS_LABEL: Record<string, string> = {
  ENVIADA: "Enviada",
  EM_ANALISE: "Em análise",
  PRE_SELECIONADO: "Pré-selecionado",
  ENTREVISTA: "Entrevista",
  APROVADO: "Aprovado",
  REJEITADO: "Não selecionado",
};

const MENSAGENS: Record<string, string> = {
  candidatura: "Candidatura enviada com sucesso.",
  perfil: "Perfil salvo.",
  curriculo: "Currículo enviado.",
};
const ERROS: Record<string, string> = {
  "arquivo-vazio": "Escolha um arquivo.",
  "somente-pdf": "Envie somente arquivo PDF.",
  "arquivo-grande": "O arquivo passa de 5 MB.",
  servico: "Serviço indisponível no momento.",
};

const field = "h-11 w-full rounded-xl border border-slate-200 bg-white px-3 text-sm text-ink focus:border-brand-blue";
const label = "text-xs font-semibold uppercase tracking-wide text-muted";

export default async function CandidatoPage({ searchParams }: { searchParams: Promise<{ ok?: string; erro?: string }> }) {
  const user = await requireRole("/candidato", ["candidate"]);
  const { ok, erro } = await searchParams;
  const supabase = await createSupabaseServerClient();

  const [{ data: profile }, { data: cp }, { data: cities }, { data: apps }] = supabase
    ? await Promise.all([
        supabase.from("profiles").select("full_name, phone, whatsapp, city_id").eq("id", user.id).maybeSingle(),
        supabase.from("candidate_profiles").select("professional_summary, resume_path").eq("profile_id", user.id).maybeSingle(),
        supabase.from("cities").select("id, name, state").order("name"),
        supabase
          .from("applications")
          .select("id, status, created_at, job:jobs(title, slug, company:companies(trade_name))")
          .eq("candidate_id", user.id)
          .order("created_at", { ascending: false }),
      ])
    : [{ data: null }, { data: null }, { data: [] }, { data: [] }];

  const msg = ok ? MENSAGENS[ok] : undefined;
  const err = erro ? ERROS[erro] ?? erro : undefined;

  return (
    <div className="flex flex-col gap-8">
      <div className="flex flex-wrap items-end justify-between gap-3">
        <div>
          <h1 className="text-2xl font-extrabold text-ink">Olá, {profile?.full_name || user.email}</h1>
          <p className="mt-1 text-sm text-muted">Acompanhe suas candidaturas e mantenha seu currículo atualizado.</p>
        </div>
        <Link href="/vagas" className="rounded-lg bg-brand-blue px-4 py-2 text-sm font-semibold text-white hover:bg-brand-blue-dark">Buscar vagas</Link>
      </div>

      {msg && <p role="status" className="rounded-lg bg-emerald-50 px-4 py-3 text-sm font-medium text-emerald-900">{msg}</p>}
      {err && <p role="alert" className="rounded-lg bg-red-50 px-4 py-3 text-sm font-medium text-red-900">{err}</p>}

      <section aria-labelledby="candidaturas-titulo" className="flex flex-col gap-3">
        <h2 id="candidaturas-titulo" className="text-lg font-bold text-ink">Minhas candidaturas</h2>
        {(apps ?? []).length === 0 ? (
          <p className="rounded-2xl border border-dashed border-slate-300 bg-white p-6 text-center text-sm text-muted">
            Você ainda não se candidatou. <Link href="/vagas" className="font-semibold text-brand-blue-dark hover:underline">Ver vagas abertas</Link>
          </p>
        ) : (
          <ul className="flex flex-col gap-3">
            {(apps ?? []).map((a) => {
              const job = a.job as unknown as { title: string; slug: string; company: { trade_name: string } | null } | null;
              return (
                <li key={a.id} className="flex flex-wrap items-center justify-between gap-3 rounded-2xl bg-white p-4 shadow-sm ring-1 ring-slate-200">
                  <div className="min-w-0">
                    <p className="font-bold text-ink">{job?.title ?? "Vaga"}</p>
                    <p className="text-sm text-muted">{job?.company?.trade_name ?? "Empresa"} · enviada em {formatDate(a.created_at)}</p>
                  </div>
                  <span className="rounded-full bg-brand-blue/10 px-3 py-1 text-xs font-semibold text-brand-blue-dark">
                    {STATUS_LABEL[a.status] ?? a.status}
                  </span>
                </li>
              );
            })}
          </ul>
        )}
      </section>

      <section aria-labelledby="perfil-titulo" className="rounded-2xl bg-white p-5 shadow-sm ring-1 ring-slate-200">
        <h2 id="perfil-titulo" className="mb-4 text-lg font-bold text-ink">Meu perfil</h2>
        <form action={updateProfileAction} className="grid gap-4 sm:grid-cols-2">
          <div className="flex flex-col gap-1.5 sm:col-span-2"><label className={label} htmlFor="full_name">Nome completo</label>
            <input id="full_name" name="full_name" required maxLength={120} defaultValue={profile?.full_name ?? ""} className={field} /></div>
          <div className="flex flex-col gap-1.5"><label className={label} htmlFor="phone">Telefone</label>
            <input id="phone" name="phone" type="tel" maxLength={20} defaultValue={profile?.phone ?? ""} className={field} /></div>
          <div className="flex flex-col gap-1.5"><label className={label} htmlFor="whatsapp">WhatsApp</label>
            <input id="whatsapp" name="whatsapp" type="tel" maxLength={20} defaultValue={profile?.whatsapp ?? ""} className={field} /></div>
          <div className="flex flex-col gap-1.5"><label className={label} htmlFor="city_id">Cidade</label>
            <select id="city_id" name="city_id" defaultValue={profile?.city_id ?? ""} className={field}>
              <option value="">Escolha</option>
              {(cities ?? []).map((c) => <option key={c.id} value={c.id}>{c.name} - {c.state}</option>)}
            </select></div>
          <div className="flex flex-col gap-1.5 sm:col-span-2"><label className={label} htmlFor="summary">Resumo profissional</label>
            <textarea id="summary" name="summary" maxLength={1000} rows={4} defaultValue={cp?.professional_summary ?? ""} className="rounded-xl border border-slate-200 bg-white p-3 text-sm text-ink focus:border-brand-blue" /></div>
          <button type="submit" className="h-11 rounded-xl bg-brand-blue text-sm font-bold text-white hover:bg-brand-blue-dark sm:col-span-2">Salvar perfil</button>
        </form>
      </section>

      <section aria-labelledby="curriculo-titulo" className="rounded-2xl bg-white p-5 shadow-sm ring-1 ring-slate-200">
        <h2 id="curriculo-titulo" className="text-lg font-bold text-ink">Meu currículo</h2>
        <p className="mt-1 text-sm text-muted">
          {cp?.resume_path ? "Você já tem um currículo enviado. Um novo envio substitui o anterior." : "Envie seu currículo em PDF, até 5 MB."}
        </p>
        <p className="mt-1 text-xs text-muted">Seu currículo é privado. Ele só é enviado a uma empresa quando você se candidata a uma vaga dela.</p>
        <form action={uploadResumeAction} className="mt-4 flex flex-col gap-3 sm:flex-row sm:items-center">
          <input name="resume" type="file" accept="application/pdf" required className="text-sm" />
          <button type="submit" className="h-11 rounded-xl bg-brand-green px-5 text-sm font-bold text-ink hover:bg-brand-green-dark hover:text-white">Enviar PDF</button>
        </form>
      </section>
    </div>
  );
}
