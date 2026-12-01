import type { Metadata } from "next";
import Link from "next/link";
import { EmptyState } from "@/components/EmptyState";
import { FilterPanel } from "@/components/FilterPanel";
import { JobCard } from "@/components/JobCard";
import { Pagination } from "@/components/Pagination";
import { SearchForm } from "@/components/SearchForm";
import { PAGE_SIZE, parseJobFilters } from "@/lib/search";
import { searchJobs } from "@/services/jobs";

export const metadata: Metadata = {
  title: "Buscar vagas",
  description: "Pesquise vagas de emprego em Porto Franco, Estreito, Imperatriz e região. Filtre por cidade, categoria, contratação e salário.",
  alternates: { canonical: "/vagas" },
};

export const revalidate = 120;

type SearchParams = Promise<Record<string, string | string[] | undefined>>;

export default async function VagasPage({ searchParams }: { searchParams: SearchParams }) {
  const filters = parseJobFilters(await searchParams);
  const result = await searchJobs(filters);
  const totalPages = Math.max(1, Math.ceil(result.total / PAGE_SIZE));

  return (
    <div className="grid gap-8 lg:grid-cols-[300px_1fr]">
      <aside className="lg:sticky lg:top-24 lg:self-start">
        <FilterPanel filters={filters} />
      </aside>

      <div className="flex min-w-0 flex-col gap-6">
        <div className="rounded-2xl bg-white p-4 shadow-sm ring-1 ring-slate-200 sm:p-5">
          <SearchForm variant="compact" defaultQ={filters.q} defaultCity={filters.city} />
        </div>

        <div className="flex flex-wrap items-baseline justify-between gap-2">
          <h1 className="text-2xl font-extrabold text-ink">Vagas de emprego</h1>
          <p className="text-sm text-muted" aria-live="polite">
            {result.total.toLocaleString("pt-BR")} {result.total === 1 ? "vaga encontrada" : "vagas encontradas"}
          </p>
        </div>

        {!result.configured && (
          <EmptyState
            title="Busca indisponível no momento"
            text="O serviço de vagas ainda não está conectado a este ambiente. Tente novamente mais tarde."
          />
        )}

        {result.configured && result.items.length === 0 && (
          <EmptyState
            title="Nenhuma vaga encontrada"
            text="Tente outros termos ou remova alguns filtros para ampliar a busca."
            action={<Link href="/vagas" className="rounded-lg bg-brand-blue px-4 py-2 text-sm font-semibold text-white">Limpar filtros</Link>}
          />
        )}

        {result.items.length > 0 && (
          <ul className="grid gap-4 sm:grid-cols-2">
            {result.items.map((job) => (
              <li key={job.id}>
                <JobCard job={job} />
              </li>
            ))}
          </ul>
        )}

        <Pagination filters={filters} totalPages={totalPages} />
      </div>
    </div>
  );
}
