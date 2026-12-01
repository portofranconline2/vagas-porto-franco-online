import Link from "next/link";
import { CATEGORY_OPTIONS, CITY_OPTIONS } from "@/lib/reference";
import {
  CONTRACT_OPTIONS,
  DATE_OPTIONS,
  SORT_OPTIONS,
  WORK_MODEL_OPTIONS,
  type JobSearchFilters,
} from "@/lib/search";

const selectClass =
  "h-11 w-full rounded-xl border border-slate-200 bg-white px-3 text-sm text-ink focus:border-brand-blue";

function Field({ id, label, children }: { id: string; label: string; children: React.ReactNode }) {
  return (
    <div className="flex flex-col gap-1.5">
      <label htmlFor={id} className="text-xs font-semibold uppercase tracking-wide text-muted">
        {label}
      </label>
      {children}
    </div>
  );
}

/** Filtros em GET: cada combinação gera uma URL própria, que pode ser compartilhada. */
export function FilterPanel({ filters }: { filters: JobSearchFilters }) {
  return (
    <form action="/vagas" className="grid gap-4 rounded-2xl border border-slate-200 bg-white p-5 shadow-sm" aria-labelledby="filtros-titulo">
      <div className="flex items-center justify-between">
        <h2 id="filtros-titulo" className="text-base font-bold text-ink">Filtrar vagas</h2>
        <Link href="/vagas" className="text-sm font-medium text-brand-blue-dark hover:underline">Limpar</Link>
      </div>

      <Field id="f-q" label="Palavra-chave">
        <input id="f-q" name="q" type="search" defaultValue={filters.q} maxLength={80} placeholder="Ex.: auxiliar, vendedor"
          className="h-11 w-full rounded-xl border border-slate-200 px-3 text-sm text-ink focus:border-brand-blue" />
      </Field>

      <Field id="f-cidade" label="Cidade">
        <select id="f-cidade" name="cidade" defaultValue={filters.city} className={selectClass}>
          <option value="">Todas</option>
          {CITY_OPTIONS.map((c) => <option key={c.slug} value={c.slug}>{c.name}</option>)}
        </select>
      </Field>

      <Field id="f-categoria" label="Categoria">
        <select id="f-categoria" name="categoria" defaultValue={filters.category} className={selectClass}>
          <option value="">Todas</option>
          {CATEGORY_OPTIONS.map((c) => <option key={c.slug} value={c.slug}>{c.name}</option>)}
        </select>
      </Field>

      <Field id="f-contrato" label="Contratação">
        <select id="f-contrato" name="contrato" defaultValue={filters.contract} className={selectClass}>
          <option value="">Todas</option>
          {CONTRACT_OPTIONS.map((c) => <option key={c.value} value={c.value}>{c.label}</option>)}
        </select>
      </Field>

      <Field id="f-modalidade" label="Modalidade">
        <select id="f-modalidade" name="modalidade" defaultValue={filters.workModel} className={selectClass}>
          <option value="">Todas</option>
          {WORK_MODEL_OPTIONS.map((c) => <option key={c.value} value={c.value}>{c.label}</option>)}
        </select>
      </Field>

      <Field id="f-salario" label="Salário mínimo (R$)">
        <input id="f-salario" name="salario" type="number" inputMode="numeric" min={1} max={1000000}
          defaultValue={filters.salaryMin ?? ""} placeholder="Ex.: 1500"
          className="h-11 w-full rounded-xl border border-slate-200 px-3 text-sm text-ink focus:border-brand-blue" />
      </Field>

      <Field id="f-data" label="Publicação">
        <select id="f-data" name="data" defaultValue={filters.posted} className={selectClass}>
          {DATE_OPTIONS.map((o) => <option key={o.value} value={o.value}>{o.label}</option>)}
        </select>
      </Field>

      <Field id="f-ordem" label="Ordenar por">
        <select id="f-ordem" name="ordem" defaultValue={filters.sort} className={selectClass}>
          {SORT_OPTIONS.map((o) => <option key={o.value} value={o.value}>{o.label}</option>)}
        </select>
      </Field>

      <button type="submit" className="h-11 rounded-xl bg-brand-blue font-semibold text-white hover:bg-brand-blue-dark">
        Aplicar filtros
      </button>
    </form>
  );
}
