import { BASE_PATH } from "@/lib/base-path";
import { CITY_OPTIONS } from "@/lib/reference";

interface SearchFormProps {
  defaultQ?: string;
  defaultCity?: string;
  variant?: "hero" | "compact";
}

/** Formulário de busca em GET: funciona sem JavaScript e gera URLs compartilháveis. */
export function SearchForm({ defaultQ = "", defaultCity = "", variant = "hero" }: SearchFormProps) {
  const isHero = variant === "hero";
  return (
    <form
      action={`${BASE_PATH}/vagas/`}
      role="search"
      className={
        isHero
          ? "grid gap-3 rounded-2xl bg-white p-3 shadow-xl ring-1 ring-black/5 sm:grid-cols-[1fr_200px_auto]"
          : "grid gap-2 sm:grid-cols-[1fr_180px_auto]"
      }
    >
      <div className="flex flex-col">
        <label htmlFor="q" className="sr-only">Cargo, empresa ou palavra-chave</label>
        <input
          id="q"
          name="q"
          type="search"
          defaultValue={defaultQ}
          placeholder="Cargo, empresa ou palavra-chave"
          maxLength={80}
          autoComplete="off"
          className="h-12 w-full rounded-xl border border-slate-200 bg-surface px-4 text-base text-ink placeholder:text-muted focus:border-brand-blue focus:bg-white"
        />
      </div>
      <div className="flex flex-col">
        <label htmlFor="cidade" className="sr-only">Localização</label>
        <select
          id="cidade"
          name="cidade"
          defaultValue={defaultCity}
          className="h-12 w-full rounded-xl border border-slate-200 bg-surface px-3 text-base text-ink focus:border-brand-blue focus:bg-white"
        >
          <option value="">Todas as cidades</option>
          {CITY_OPTIONS.map((city) => (
            <option key={city.slug} value={city.slug}>{city.name}</option>
          ))}
        </select>
      </div>
      <button
        type="submit"
        className="h-12 rounded-xl bg-brand-green px-6 text-base font-bold text-ink shadow-sm transition hover:bg-brand-green-dark hover:text-white"
      >
        Buscar vagas
      </button>
    </form>
  );
}
