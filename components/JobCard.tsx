import Image from "next/image";
import Link from "next/link";
import { formatDate, formatSalaryRange } from "@/lib/format";
import { CONTRACT_OPTIONS, WORK_MODEL_OPTIONS } from "@/lib/search";
import type { JobListItem } from "@/types/database";

function label<T extends string>(options: { value: T; label: string }[], value: T): string {
  return options.find((o) => o.value === value)?.label ?? value;
}

export function JobCard({ job }: { job: JobListItem }) {
  const salary = formatSalaryRange(job.salary_min, job.salary_max);
  const location = job.city ? `${job.city.name} - ${job.city.state}` : "Região";

  return (
    <article className="group relative flex flex-col gap-3 rounded-2xl border border-slate-200 bg-white p-5 shadow-sm transition hover:-translate-y-0.5 hover:border-brand-green hover:shadow-md">
      {job.featured && (
        <span className="absolute right-4 top-4 rounded-full bg-brand-green/15 px-2.5 py-0.5 text-xs font-semibold text-brand-green-dark">
          Destaque
        </span>
      )}

      <div className="flex items-start gap-3">
        <div className="flex h-12 w-12 shrink-0 items-center justify-center overflow-hidden rounded-xl border border-slate-200 bg-surface">
          {job.company?.logo_url ? (
            <Image
              src={job.company.logo_url}
              alt={`Logo de ${job.company.trade_name}`}
              width={48}
              height={48}
              unoptimized
              className="h-full w-full object-contain"
            />
          ) : (
            <span aria-hidden="true" className="text-lg font-bold text-brand-blue">
              {job.company?.trade_name?.charAt(0) ?? "V"}
            </span>
          )}
        </div>
        <div className="min-w-0 pr-16">
          <h2 className="line-clamp-2 text-base font-bold leading-snug text-ink">
            <Link href={`/vaga/?s=${job.slug}`} className="after:absolute after:inset-0 focus:outline-none">
              {job.title}
            </Link>
          </h2>
          <p className="mt-0.5 flex flex-wrap items-center gap-1 text-sm text-muted">
            {job.company?.trade_name ?? "Empresa"}
            {job.company?.is_verified && (
              <span className="inline-flex items-center gap-1 rounded-full bg-brand-blue/10 px-2 py-0.5 text-xs font-semibold text-brand-blue-dark">
                <span aria-hidden="true">✓</span> Empresa verificada
              </span>
            )}
          </p>
        </div>
      </div>

      <ul className="flex flex-wrap gap-2 text-xs font-medium text-ink">
        <li className="rounded-md bg-surface px-2 py-1">{location}</li>
        <li className="rounded-md bg-surface px-2 py-1">{label(WORK_MODEL_OPTIONS, job.work_model)}</li>
        <li className="rounded-md bg-surface px-2 py-1">{label(CONTRACT_OPTIONS, job.contract_type)}</li>
      </ul>

      <div className="mt-auto flex items-center justify-between gap-3 pt-1">
        <div className="min-w-0">
          {salary ? (
            <p className="text-sm font-semibold text-brand-blue-dark">{salary}</p>
          ) : (
            <p className="text-sm text-muted">Salário a combinar</p>
          )}
          {job.published_at && (
            <p className="text-xs text-muted">Publicada em {formatDate(job.published_at)}</p>
          )}
        </div>
        <span className="shrink-0 rounded-lg bg-brand-blue px-3 py-2 text-sm font-semibold text-white group-hover:bg-brand-blue-dark">
          Ver vaga
        </span>
      </div>
    </article>
  );
}
