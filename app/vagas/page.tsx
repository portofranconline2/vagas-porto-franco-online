"use client";

import Link from "next/link";
import { Suspense, useEffect, useMemo, useState } from "react";
import { useSearchParams } from "next/navigation";
import { EmptyState } from "@/components/EmptyState";
import { FilterPanel } from "@/components/FilterPanel";
import { JobCard } from "@/components/JobCard";
import { Pagination } from "@/components/Pagination";
import { SearchForm } from "@/components/SearchForm";
import { PAGE_SIZE, parseJobFilters } from "@/lib/search";
import { searchJobs, type JobListResult } from "@/services/jobs";

function VagasContent() {
  const params = useSearchParams();
  const query = params.toString();
  const filters = useMemo(() => parseJobFilters(Object.fromEntries(new URLSearchParams(query))), [query]);
  const [loaded, setLoaded] = useState<{ query: string; data: JobListResult } | null>(null);
  const result = loaded && loaded.query === query ? loaded.data : null;

  useEffect(() => {
    document.title = "Buscar vagas | Vagas Porto Franco Online";
  }, []);

  useEffect(() => {
    let alive = true;
    searchJobs(filters).then((data) => {
      if (alive) setLoaded({ query, data });
    });
    return () => {
      alive = false;
    };
  }, [filters, query]);

  const total = result?.total ?? 0;
  const totalPages = Math.max(1, Math.ceil(total / PAGE_SIZE));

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
            {result ? `${total.toLocaleString("pt-BR")} ${total === 1 ? "vaga encontrada" : "vagas encontradas"}` : "Buscando vagas…"}
          </p>
        </div>

        {result && !result.configured && (
          <EmptyState
            title="Busca indisponível no momento"
            text="O serviço de vagas ainda não está conectado a este ambiente. Tente novamente mais tarde."
          />
        )}

        {result?.configured && result.items.length === 0 && (
          <EmptyState
            title="Nenhuma vaga encontrada"
            text="Tente outros termos ou remova alguns filtros para ampliar a busca."
            action={<Link href="/vagas/" className="rounded-lg bg-brand-blue px-4 py-2 text-sm font-semibold text-white">Limpar filtros</Link>}
          />
        )}

        {result && result.items.length > 0 && (
          <ul className="grid gap-4 sm:grid-cols-2">
            {result.items.map((job) => (
              <li key={job.id}>
                <JobCard job={job} />
              </li>
            ))}
          </ul>
        )}

        {result && <Pagination filters={filters} totalPages={totalPages} />}
      </div>
    </div>
  );
}

export default function VagasPage() {
  // useSearchParams precisa de limite de Suspense para o build estático.
  return (
    <Suspense fallback={<p className="text-sm text-muted">Carregando vagas…</p>}>
      <VagasContent />
    </Suspense>
  );
}
