"use client";

import Link from "next/link";
import { useSearchParams } from "next/navigation";
import { Suspense, useEffect, useState } from "react";
import { formatDate } from "@/lib/format";
import { excluirVagaAction } from "@/app/empresa/actions";
import { getBrowserSupabase } from "@/lib/supabase/browser";
import { useRequireRole } from "@/lib/use-require-role";

const COMPANY_STATUS: Record<string, string> = {
  PENDENTE: "Em análise pela equipe",
  APROVADA: "Aprovada: suas vagas aparecem no site",
  VERIFIED: "Verificada: suas vagas aparecem no site com o selo",
  REJEITADA: "Não aprovada. Fale com a equipe.",
  SUSPENSA: "Suspensa. Fale com a equipe.",
};

const JOB_STATUS: Record<string, string> = {
  PENDING: "Aguardando aprovação",
  APPROVED: "Publicada",
  PAUSED: "Pausada",
  CLOSED: "Encerrada",
  REJECTED: "Rejeitada",
  CHANGES_REQUESTED: "Ajustes pedidos",
  SUSPENDED: "Suspensa",
};

const APP_STATUS: Record<string, string> = {
  ENVIADA: "Enviada",
  EM_ANALISE: "Em análise",
  PRE_SELECIONADO: "Pré-selecionado",
  ENTREVISTA: "Entrevista",
  APROVADO: "Aprovado",
  REJEITADO: "Não selecionado",
};

const MENSAGENS: Record<string, string> = {
  cadastro: "Empresa enviada para análise.",
  vaga: "Vaga enviada. Ela aparece no site depois da aprovação da equipe.",
};

/** Link direto para o WhatsApp do candidato (só com dígitos, código do Brasil). */
function whatsappLink(raw: string | null): string | null {
  if (!raw) return null;
  const digits = raw.replace(/\D/g, "");
  if (digits.length < 10) return null;
  return `https://wa.me/${digits.startsWith("55") ? digits : `55${digits}`}`;
}

interface CompanyRow {
  id: string;
  trade_name: string;
  status: string;
}

interface JobRow {
  id: string;
  title: string;
  status: string;
  created_at: string;
}

interface CompanyApplication {
  id: string;
  job_title: string;
  status: string;
  created_at: string;
  contact_consent: boolean;
  candidate_name: string | null;
  candidate_whatsapp: string | null;
}

function EmpresaContent() {
  const user = useRequireRole(["company", "admin"], "/empresa/");
  const params = useSearchParams();
  const ok = params.get("ok") ?? undefined;

  const [company, setCompany] = useState<CompanyRow | null | undefined>(undefined);
  const [jobs, setJobs] = useState<JobRow[]>([]);
  const [candidaturas, setCandidaturas] = useState<CompanyApplication[]>([]);

  useEffect(() => {
    if (!user) return;
    document.title = "Painel da empresa | Vagas Porto Franco Online";
    const supabase = getBrowserSupabase();
    if (!supabase) return;
    (async () => {
      const { data: c } = await supabase.from("companies").select("id, trade_name, status").maybeSingle();
      if (!c) {
        setCompany(null);
        return;
      }
      setCompany(c as CompanyRow);
      const [{ data: j }, { data: a }] = await Promise.all([
        supabase.from("jobs").select("id, title, status, created_at").eq("company_id", c.id).order("created_at", { ascending: false }).limit(50),
        supabase.rpc("company_applications", { p_company_id: c.id }),
      ]);
      setJobs((j ?? []) as JobRow[]);
      setCandidaturas((a ?? []) as CompanyApplication[]);
    })();
  }, [user]);

  if (!user || company === undefined) return <p className="text-sm text-muted">Carregando painel…</p>;

  if (company === null) {
    return (
      <div className="mx-auto flex max-w-xl flex-col items-center gap-4 rounded-2xl bg-white p-8 text-center shadow-sm ring-1 ring-slate-200">
        <h1 className="text-2xl font-extrabold text-ink">Ainda não há uma empresa cadastrada</h1>
        <p className="text-sm text-muted">Cadastre sua empresa para começar a publicar vagas.</p>
        <Link href="/empresa/cadastro/" className="rounded-xl bg-brand-blue px-5 py-3 font-semibold text-white hover:bg-brand-blue-dark">Cadastrar empresa</Link>
      </div>
    );
  }

  const recentes = candidaturas.slice(0, 30);
  const msg = ok ? MENSAGENS[ok] : undefined;

  return (
    <div className="flex flex-col gap-8">
      <div className="flex flex-wrap items-end justify-between gap-3">
        <div>
          <p className="text-xs font-semibold uppercase tracking-widest text-brand-blue-dark">Painel da empresa</p>
          <h1 className="text-2xl font-extrabold text-ink">{company.trade_name}</h1>
          <p className="mt-1 text-sm text-muted">{COMPANY_STATUS[company.status] ?? company.status}</p>
        </div>
        <Link href="/empresa/vagas/nova/" className="rounded-xl bg-brand-green px-5 py-3 text-sm font-bold text-ink hover:bg-brand-green-dark hover:text-white">
          Publicar nova vaga
        </Link>
      </div>

      {msg && <p role="status" className="rounded-lg bg-emerald-50 px-4 py-3 text-sm font-medium text-emerald-900">{msg}</p>}
      {user.role === "admin" && <p className="text-xs text-muted">Visualização de administrador.</p>}

      <div className="grid gap-4 sm:grid-cols-3">
        <div className="rounded-2xl bg-white p-5 shadow-sm ring-1 ring-slate-200"><p className="text-xs text-muted">Vagas</p><p className="mt-1 text-3xl font-extrabold text-brand-blue-dark">{jobs.length}</p></div>
        <div className="rounded-2xl bg-white p-5 shadow-sm ring-1 ring-slate-200"><p className="text-xs text-muted">Candidaturas</p><p className="mt-1 text-3xl font-extrabold text-brand-blue-dark">{candidaturas.length}</p></div>
        <div className="rounded-2xl bg-white p-5 shadow-sm ring-1 ring-slate-200"><p className="text-xs text-muted">Publicadas</p><p className="mt-1 text-3xl font-extrabold text-brand-blue-dark">{jobs.filter((j) => j.status === "APPROVED").length}</p></div>
      </div>

      <section aria-labelledby="vagas-titulo" className="flex flex-col gap-3">
        <h2 id="vagas-titulo" className="text-lg font-bold text-ink">Minhas vagas</h2>
        {jobs.length === 0 ? (
          <p className="rounded-2xl border border-dashed border-slate-300 bg-white p-6 text-center text-sm text-muted">Nenhuma vaga publicada ainda.</p>
        ) : (
          <ul className="flex flex-col gap-2">
            {jobs.map((j) => (
              <li key={j.id} className="flex flex-wrap items-center justify-between gap-2 rounded-xl bg-white p-4 shadow-sm ring-1 ring-slate-200">
                <span className="font-semibold text-ink">{j.title}</span>
                <span className="text-sm text-muted">{JOB_STATUS[j.status] ?? j.status} · {formatDate(j.created_at)}</span>
                <button
                  type="button"
                  onClick={async () => {
                    const erro = await excluirVagaAction(j.id);
                    if (erro) { alert(erro); return; }
                    setJobs((atuais) => atuais.filter((x) => x.id !== j.id));
                  }}
                  className="rounded-lg border border-red-300 px-3 py-1.5 text-xs font-semibold text-red-700 hover:bg-red-50"
                >
                  Excluir vaga
                </button>
              </li>
            ))}
          </ul>
        )}
      </section>

      <section aria-labelledby="cand-titulo" className="flex flex-col gap-3">
        <h2 id="cand-titulo" className="text-lg font-bold text-ink">Candidaturas recebidas</h2>
        <p className="text-xs text-muted">
          Nome e WhatsApp aparecem só quando o candidato autorizou o contato naquela vaga. O currículo não fica disponível aqui.
        </p>
        {recentes.length === 0 ? (
          <p className="rounded-2xl border border-dashed border-slate-300 bg-white p-6 text-center text-sm text-muted">Nenhuma candidatura recebida ainda.</p>
        ) : (
          <ul className="flex flex-col gap-2">
            {recentes.map((a) => {
              const wa = a.contact_consent ? whatsappLink(a.candidate_whatsapp) : null;
              return (
                <li key={a.id} className="flex flex-col gap-2 rounded-xl bg-white p-4 shadow-sm ring-1 ring-slate-200 sm:flex-row sm:items-center sm:justify-between">
                  <div className="min-w-0">
                    <p className="font-semibold text-ink">{a.job_title}</p>
                    <p className="text-sm text-muted">{APP_STATUS[a.status] ?? a.status} · {formatDate(a.created_at)}</p>
                  </div>
                  {a.contact_consent ? (
                    <div className="flex flex-wrap items-center gap-2 text-sm">
                      <span className="font-semibold text-ink">{a.candidate_name ?? "Candidato"}</span>
                      {wa && (
                        <a href={wa} target="_blank" rel="noopener noreferrer" className="rounded-lg bg-brand-green px-3 py-2 text-xs font-bold text-ink hover:bg-brand-green-dark hover:text-white">
                          Chamar no WhatsApp
                        </a>
                      )}
                    </div>
                  ) : (
                    <span className="text-xs text-muted">Contato não autorizado pelo candidato</span>
                  )}
                </li>
              );
            })}
          </ul>
        )}
      </section>
    </div>
  );
}

export default function EmpresaPage() {
  return (
    <Suspense fallback={<p className="text-sm text-muted">Carregando…</p>}>
      <EmpresaContent />
    </Suspense>
  );
}
