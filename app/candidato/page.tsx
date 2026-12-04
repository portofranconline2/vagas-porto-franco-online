"use client";

import { caminhoComBase } from "@/lib/base-path";

import Link from "next/link";
import { useRouter, useSearchParams } from "next/navigation";
import { Suspense, useEffect, useState, type FormEvent } from "react";
import { updateProfileAction, uploadResumeAction } from "@/app/candidato/actions";
import { formatDate } from "@/lib/format";
import { useRequireRole } from "@/lib/use-require-role";
import { getBrowserSupabase } from "@/lib/supabase/browser";
import { getCities, type CityRow } from "@/services/cities";
import { ExampleBox } from "@/components/ExampleBox";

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

interface ApplicationRow {
  id: string;
  status: string;
  created_at: string;
  job: { title: string; slug: string; company: { trade_name: string } | null } | null;
}

interface ProfileRow {
  full_name: string | null;
  phone: string | null;
  whatsapp: string | null;
  city_id: number | null;
}

interface CandidateRow {
  professional_summary: string | null;
  resume_path: string | null;
}

/** Busca os dados da área do candidato (sem atualizar estado aqui). */
async function fetchCandidate(userId: string): Promise<{ profile: ProfileRow | null; cp: CandidateRow | null; apps: ApplicationRow[] } | null> {
  const supabase = getBrowserSupabase();
  if (!supabase) return null;
  const [{ data: p }, { data: c }, { data: a }] = await Promise.all([
    supabase.from("profiles").select("full_name, phone, whatsapp, city_id").eq("id", userId).maybeSingle(),
    supabase.from("candidate_profiles").select("professional_summary, resume_path").eq("profile_id", userId).maybeSingle(),
    supabase
      .from("applications")
      .select("id, status, created_at, job:jobs(title, slug, company:companies(trade_name))")
      .eq("candidate_id", userId)
      .order("created_at", { ascending: false }),
  ]);
  return {
    profile: (p as ProfileRow) ?? null,
    cp: (c as CandidateRow) ?? null,
    apps: (a ?? []) as unknown as ApplicationRow[],
  };
}

function CandidatoContent() {
  const user = useRequireRole(["candidate"], "/candidato/");
  const params = useSearchParams();
  const router = useRouter();
  const ok = params.get("ok") ?? undefined;
  const erro = params.get("erro") ?? undefined;

  const [profile, setProfile] = useState<ProfileRow | null>(null);
  const [cp, setCp] = useState<CandidateRow | null>(null);
  const [cities, setCities] = useState<CityRow[]>([]);
  const [apps, setApps] = useState<ApplicationRow[]>([]);
  const [sending, setSending] = useState(false);

  useEffect(() => {
    document.title = "Minha área | Vagas Porto Franco Online";
    getCities().then(setCities);
  }, []);

  useEffect(() => {
    if (!user) return;
    let alive = true;
    fetchCandidate(user.id).then((d) => {
      if (!alive || !d) return;
      setProfile(d.profile);
      setCp(d.cp);
      setApps(d.apps);
    });
    return () => {
      alive = false;
    };
  }, [user]);

  async function recarregar(userId: string) {
    const d = await fetchCandidate(userId);
    if (!d) return;
    setProfile(d.profile);
    setCp(d.cp);
    setApps(d.apps);
  }

  if (!user) return <p className="text-sm text-muted">Verificando acesso…</p>;

  const msg = ok ? MENSAGENS[ok] : undefined;
  const err = erro ? ERROS[erro] ?? erro : undefined;

  async function submit(e: FormEvent<HTMLFormElement>, action: (f: FormData) => Promise<string>) {
    e.preventDefault();
    setSending(true);
    const destino = await action(new FormData(e.currentTarget));
    setSending(false);
    router.push(caminhoComBase(destino));
    if (user) recarregar(user.id);
  }

  return (
    <div className="flex flex-col gap-8">
      <div className="flex flex-wrap items-end justify-between gap-3">
        <div>
          <h1 className="text-2xl font-extrabold text-ink">Olá, {profile?.full_name || user.email}</h1>
          <p className="mt-1 text-sm text-muted">Acompanhe suas candidaturas e mantenha seu currículo atualizado.</p>
        </div>
        <Link href="/vagas/" className="rounded-lg bg-brand-blue px-4 py-2 text-sm font-semibold text-white hover:bg-brand-blue-dark">Buscar vagas</Link>
      </div>

      {msg && <p role="status" className="rounded-lg bg-emerald-50 px-4 py-3 text-sm font-medium text-emerald-900">{msg}</p>}
      {err && <p role="alert" className="rounded-lg bg-red-50 px-4 py-3 text-sm font-medium text-red-900">{err}</p>}

      <section aria-labelledby="candidaturas-titulo" className="flex flex-col gap-3">
        <h2 id="candidaturas-titulo" className="text-lg font-bold text-ink">Minhas candidaturas</h2>
        {apps.length === 0 ? (
          <ExampleBox title="como se candidatar em 3 passos">
            <ol className="grid gap-2 sm:grid-cols-3">
              <li className="rounded-xl bg-white p-3"><span className="font-bold text-brand-blue-dark">1.</span> Busque uma vaga, por exemplo “Vendedor”</li>
              <li className="rounded-xl bg-white p-3"><span className="font-bold text-brand-blue-dark">2.</span> Marque a autorização e clique em <strong>Candidatar-se</strong></li>
              <li className="rounded-xl bg-white p-3"><span className="font-bold text-brand-blue-dark">3.</span> Acompanhe o andamento aqui, nesta página</li>
            </ol>
            <Link href="/vagas/" className="mt-3 inline-flex font-semibold text-brand-blue-dark hover:underline">Ver vagas abertas →</Link>
          </ExampleBox>
        ) : (
          <ul className="flex flex-col gap-3">
            {apps.map((a) => (
              <li key={a.id} className="flex flex-wrap items-center justify-between gap-3 rounded-2xl bg-white p-4 shadow-sm ring-1 ring-slate-200">
                <div className="min-w-0">
                  <p className="font-bold text-ink">{a.job?.title ?? "Vaga"}</p>
                  <p className="text-sm text-muted">{a.job?.company?.trade_name ?? "Empresa"} · enviada em {formatDate(a.created_at)}</p>
                </div>
                <span className="rounded-full bg-brand-blue/10 px-3 py-1 text-xs font-semibold text-brand-blue-dark">
                  {STATUS_LABEL[a.status] ?? a.status}
                </span>
              </li>
            ))}
          </ul>
        )}
      </section>

      <section aria-labelledby="perfil-titulo" className="rounded-2xl bg-white p-5 shadow-sm ring-1 ring-slate-200">
        <h2 id="perfil-titulo" className="mb-4 text-lg font-bold text-ink">Meu perfil</h2>
        <form onSubmit={(e) => submit(e, updateProfileAction)} className="grid gap-4 sm:grid-cols-2">
          <div className="flex flex-col gap-1.5 sm:col-span-2"><label className={label} htmlFor="full_name">Nome completo</label>
            <input id="full_name" name="full_name" required maxLength={120} defaultValue={profile?.full_name ?? ""} className={field} /></div>
          <div className="flex flex-col gap-1.5"><label className={label} htmlFor="phone">Telefone</label>
            <input id="phone" name="phone" type="tel" maxLength={20} defaultValue={profile?.phone ?? ""} className={field} /></div>
          <div className="flex flex-col gap-1.5"><label className={label} htmlFor="whatsapp">WhatsApp</label>
            <input id="whatsapp" name="whatsapp" type="tel" maxLength={20} defaultValue={profile?.whatsapp ?? ""} className={field} /></div>
          <div className="flex flex-col gap-1.5"><label className={label} htmlFor="city_id">Cidade</label>
            <select id="city_id" name="city_id" defaultValue={profile?.city_id ?? ""} className={field}>
              <option value="">Escolha</option>
              {cities.map((c) => <option key={c.id} value={c.id}>{c.name} - {c.state}</option>)}
            </select></div>
          <div className="flex flex-col gap-1.5 sm:col-span-2"><label className={label} htmlFor="summary">Resumo profissional</label>
            <textarea id="summary" name="summary" maxLength={1000} rows={4} defaultValue={cp?.professional_summary ?? ""} className="rounded-xl border border-slate-200 bg-white p-3 text-sm text-ink focus:border-brand-blue" /></div>
          <button type="submit" disabled={sending} className="h-11 rounded-xl bg-brand-blue text-sm font-bold text-white hover:bg-brand-blue-dark disabled:opacity-60 sm:col-span-2">Salvar perfil</button>
        </form>
      </section>

      <section aria-labelledby="curriculo-titulo" className="rounded-2xl bg-white p-5 shadow-sm ring-1 ring-slate-200">
        <h2 id="curriculo-titulo" className="text-lg font-bold text-ink">Meu currículo</h2>
        <p className="mt-1 text-sm text-muted">
          {cp?.resume_path ? "Você já tem um currículo enviado. Um novo envio substitui o anterior." : "Envie seu currículo em PDF, até 5 MB."}
        </p>
        <p className="mt-1 text-xs text-muted">Seu currículo é privado. Ele só é enviado a uma empresa quando você se candidata a uma vaga dela.</p>
        <form onSubmit={(e) => submit(e, uploadResumeAction)} className="mt-4 flex flex-col gap-3 sm:flex-row sm:items-center">
          <input name="resume" type="file" accept="application/pdf" required className="text-sm" />
          <button type="submit" disabled={sending} className="h-11 rounded-xl bg-brand-green px-5 text-sm font-bold text-ink hover:bg-brand-green-dark hover:text-white disabled:opacity-60">Enviar PDF</button>
        </form>
      </section>
    </div>
  );
}

export default function CandidatoPage() {
  return (
    <Suspense fallback={<p className="text-sm text-muted">Carregando…</p>}>
      <CandidatoContent />
    </Suspense>
  );
}
