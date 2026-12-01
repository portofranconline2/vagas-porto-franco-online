import Link from "next/link";
import { buildJobsQuery, type JobSearchFilters } from "@/lib/search";

interface PaginationProps {
  filters: JobSearchFilters;
  totalPages: number;
}

/** Paginação com links reais (acessível por teclado e sem JavaScript). */
export function Pagination({ filters, totalPages }: PaginationProps) {
  if (totalPages <= 1) return null;
  const current = filters.page;
  const href = (page: number) => buildJobsQuery({ ...filters, page });

  const pages: number[] = [];
  for (let p = Math.max(1, current - 2); p <= Math.min(totalPages, current + 2); p++) pages.push(p);

  const linkBase = "inline-flex h-10 min-w-10 items-center justify-center rounded-lg px-3 text-sm font-medium";

  return (
    <nav aria-label="Paginação" className="mt-8 flex flex-wrap items-center justify-center gap-2">
      {current > 1 && (
        <Link href={href(current - 1)} className={`${linkBase} border border-slate-200 bg-white text-ink hover:border-brand-blue`}>
          Anterior
        </Link>
      )}
      {pages.map((p) => (
        <Link
          key={p}
          href={href(p)}
          aria-current={p === current ? "page" : undefined}
          className={
            p === current
              ? `${linkBase} bg-brand-blue text-white`
              : `${linkBase} border border-slate-200 bg-white text-ink hover:border-brand-blue`
          }
        >
          {p}
        </Link>
      ))}
      {current < totalPages && (
        <Link href={href(current + 1)} className={`${linkBase} border border-slate-200 bg-white text-ink hover:border-brand-blue`}>
          Próxima
        </Link>
      )}
    </nav>
  );
}
