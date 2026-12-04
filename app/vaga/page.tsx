"use client";

import { caminhoComBase } from "@/lib/base-path";

import Link from "next/link";
import { useSearchParams, useRouter } from "next/navigation";
import { Suspense, useEffect, useState, type FormEvent } from "react";
import { ShareButtons } from "@/components/ShareButtons";
import { formatDate, formatSalaryRange } from "@/lib/format";
import { getSiteUrl } from "@/lib/env";
import { buildJobPostingJsonLd } from "@/lib/seo";
import { CONTRACT_OPTIONS, WORK_MODEL_OPTIONS } from "@/lib/search";
import { applyToJobAction } from "@/app/candidato/actions";
import { getCurrentUser, type CurrentUser } from "@/lib/session";
import { getJobBySlug } from "@/services/jobs";
import type { JobDetail } from "@/types/database";

function label<T extends string>(options: { value: T; label: string }[], value: T) {
  return options.find((o) => o.value === value)?.label ?? value;
}

function Info({ term, children }: { term: string; children: React.ReactNode }) {
  return (
    <div className="flex flex-col gap-1 rounded-xl bg-surface p-4">
      <dt className="text-xs font-semibold uppercase tracking-wide text-muted">{term}</dt>
      <dd className="text-sm font-semibold text-ink">{children}</dd>
    </div>
  );
}

function TextBlock({ title, text }: { title: string; text: string | null }) {
  if (!text) return null;
  return (
    <section className="flex flex-col gap-2">
      <h2 className="text-lg font-bold text-ink">{title}</h2>
      <p className="whitespace-pre-line text-base leading-relaxed text-ink/90">{text}</p>
    </section>
  );
}

const ERROS_CANDIDATURA: Record<string, string> = {
  "ja-candidatado": "Você já se candidatou a esta vaga.",
  "nao-foi-possivel": "Não foi possível enviar sua candidatura agora. Tente novamente.",
  servico: "Serviço indisponível no momento.",
};

function VagaContent() {
  const params = useSearchParams();
  const router = useRouter();
  const slug = params.get("s") ?? "";
  const erro = params.get("erro") ?? undefined;

  const [job, setJob] = useState<JobDetail | null | undefined>(undefined);
  const [user, setUser] = useState<CurrentUser | null>(null);
  const [sending, setSending] = useState(false);

  useEffect(() => {
    let alive = true;
    getJobBySlug(slug).then((j) => {
      if (alive) setJob(j);
    });
    getCurrentUser().then((u) => {
      if (alive) setUser(u);
    });
    return () => {
      alive = false;
    };
  }, [slug]);

  useEffect(() => {
    if (job) document.title = `${job.title} em ${job.city?.name ?? "Porto Franco"} | Vagas Porto Franco Online`;
  }, [job]);

  if (job === undefined) return <p className="text-sm text-muted">Carregando vaga…</p>;

  if (job === null) {
    return (
      <div className="mx-auto flex max-w-xl flex-col items-center gap-4 rounded-2xl bg-white p-8 text-center shadow-sm ring-1 ring-slate-200">
        <h1 className="text-2xl font-extrabold text-ink">Vaga não encontrada</h1>
        <p className="text-sm text-muted">Ela pode ter sido encerrada ou o link está incorreto.</p>
        <Link href="/vagas/" className="rounded-xl bg-brand-blue px-5 py-3 font-semibold text-white hover:bg-brand-blue-dark">Ver todas as vagas</Link>
      </div>
    );
  }

  const erroCandidatura = erro ? ERROS_CANDIDATURA[erro] : undefined;
  const salary = formatSalaryRange(job.salary_min, job.salary_max);
  const url = `${getSiteUrl()}/vaga/?s=${job.slug}`;
  const jsonLd = buildJobPostingJsonLd(job);

  async function onApply(e: FormEvent<HTMLFormElement>) {
    e.preventDefault();
    setSending(true);
    const destino = await applyToJobAction(new FormData(e.currentTarget));
    router.push(caminhoComBase(destino));
  }

  return (
    <article className="grid gap-8 lg:grid-cols-[1fr_340px]">
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd) }} />

      <div className="flex min-w-0 flex-col gap-8">
        <nav aria-label="Trilha de navegação" className="text-sm text-muted">
          <Link href="/vagas/" className="hover:text-ink hover:underline">Vagas</Link>
          <span aria-hidden="true"> / </span>
          <span className="text-ink">{job.title}</span>
        </nav>

        <header className="flex flex-col gap-3">
          <h1 className="text-3xl font-extrabold leading-tight text-ink sm:text-4xl">{job.title}</h1>
          <p className="flex flex-wrap items-center gap-2 text-base text-muted">
            <span className="font-semibold text-ink">{job.company?.trade_name ?? "Empresa"}</span>
            {job.company?.is_verified && (
              <span className="inline-flex items-center gap-1 rounded-full bg-brand-blue/10 px-2.5 py-0.5 text-xs font-semibold text-brand-blue-dark">
                <span aria-hidden="true">✓</span> Empresa verificada
              </span>
            )}
            {job.featured && (
              <span className="rounded-full bg-brand-green/15 px-2.5 py-0.5 text-xs font-semibold text-brand-green-dark">Destaque</span>
            )}
          </p>
        </header>

        <dl className="grid grid-cols-2 gap-3 sm:grid-cols-3">
          <Info term="Cidade">{job.city ? `${job.city.name} - ${job.city.state}` : "Região"}</Info>
          <Info term="Modalidade">{label(WORK_MODEL_OPTIONS, job.work_model)}</Info>
          <Info term="Contratação">{label(CONTRACT_OPTIONS, job.contract_type)}</Info>
          <Info term="Salário">{salary ?? "A combinar"}</Info>
          <Info term="Vagas">{job.positions}</Info>
          <Info term="Prazo">{job.deadline ? new Date(`${job.deadline}T12:00:00`).toLocaleDateString("pt-BR") : "Até preencher"}</Info>
          {job.education_level && <Info term="Escolaridade">{job.education_level}</Info>}
          {job.experience && <Info term="Experiência">{job.experience}</Info>}
          {job.published_at && <Info term="Publicada em">{formatDate(job.published_at)}</Info>}
        </dl>

        <TextBlock title="Descrição da vaga" text={job.description} />
        <TextBlock title="Responsabilidades" text={job.responsibilities} />
        <TextBlock title="Requisitos" text={job.requirements} />
        <TextBlock title="Benefícios" text={job.benefits} />

        <p className="rounded-xl border border-amber-200 bg-amber-50 p-4 text-sm text-amber-900">
          <strong>Atenção:</strong> nunca pague taxas para se candidatar. Desconfie de contatos que pedem depósito ou dados bancários e denuncie vagas suspeitas.
        </p>
      </div>

      <aside className="flex flex-col gap-4 lg:sticky lg:top-24 lg:self-start">
        <div className="flex flex-col gap-3 rounded-2xl border border-slate-200 bg-white p-5 shadow-sm">
          {erroCandidatura && (
            <p role="alert" className="rounded-lg bg-red-50 px-4 py-3 text-sm font-medium text-red-900">{erroCandidatura}</p>
          )}
          {user?.role === "candidate" ? (
            <form onSubmit={onApply} className="flex flex-col gap-3">
              <input type="hidden" name="job_id" value={job.id} />
              <input type="hidden" name="company_id" value={job.company_id} />
              <input type="hidden" name="slug" value={job.slug} />
              <label htmlFor="mensagem" className="text-xs font-semibold uppercase tracking-wide text-muted">Mensagem para a empresa (opcional)</label>
              <textarea id="mensagem" name="message" maxLength={1000} rows={3} className="rounded-xl border border-slate-200 bg-surface p-3 text-sm focus:border-brand-blue" />
              <label className="flex items-start gap-3 rounded-xl bg-surface p-3 text-xs text-ink">
                <input type="checkbox" name="contact_consent" className="mt-0.5 h-4 w-4 accent-brand-blue" />
                <span>Autorizo a empresa a ver meu <strong>nome e WhatsApp</strong> nesta candidatura. Meu currículo continua privado.</span>
              </label>
              <button type="submit" disabled={sending} className="flex h-12 items-center justify-center rounded-xl bg-brand-green text-base font-bold text-ink hover:bg-brand-green-dark hover:text-white disabled:opacity-60">
                {sending ? "Enviando…" : "Candidatar-se"}
              </button>
              <p className="text-center text-xs text-muted">Seu currículo cadastrado é enviado junto. Você acompanha tudo em Minha área.</p>
            </form>
          ) : (
            <>
              <Link
                href={user ? "/candidato/" : `/entrar/?motivo=candidatura&vaga=${job.slug}`}
                className="flex h-12 items-center justify-center rounded-xl bg-brand-green text-base font-bold text-ink hover:bg-brand-green-dark hover:text-white"
              >
                {user ? "Abrir minha área" : "Entrar para se candidatar"}
              </Link>
              <p className="text-center text-xs text-muted">Você precisa de uma conta de candidato para se candidatar.</p>
            </>
          )}
        </div>

        <div className="flex flex-col gap-3 rounded-2xl border border-slate-200 bg-white p-5 shadow-sm">
          <p className="text-sm font-bold text-ink">Compartilhar esta vaga</p>
          <ShareButtons url={url} title={job.title} />
        </div>

        <p className="px-1 text-xs text-muted">
          <Link href="/vagas/" className="font-semibold text-brand-blue-dark hover:underline">← Voltar para a busca</Link>
        </p>
      </aside>
    </article>
  );
}

export default function VagaPage() {
  return (
    <Suspense fallback={<p className="text-sm text-muted">Carregando vaga…</p>}>
      <VagaContent />
    </Suspense>
  );
}
