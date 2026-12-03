import Image from "next/image";
import type { SiteContent } from "@/lib/site-content";
import { Reveal } from "@/components/Reveal";
import { assetUrl } from "@/lib/base-path";

/** Destaque da marca (@portofranco.online) e chamada de divulgação. Tudo editável no painel admin. */
export function BrandSpotlight({ brand, highlight }: Pick<SiteContent, "brand" | "highlight">) {
  if (!brand.enabled && !highlight.enabled) return null;

  return (
    <section aria-labelledby="marca-titulo" className="grid gap-4 md:grid-cols-2">
      <h2 id="marca-titulo" className="sr-only">Porto Franco Online e divulgação</h2>

      {brand.enabled && (
        <Reveal className="h-full">
          <a
            href={brand.url}
            target="_blank"
            rel="noopener noreferrer"
            className="group flex h-full items-center gap-5 rounded-2xl bg-white p-6 shadow-sm ring-1 ring-slate-200 transition hover:-translate-y-0.5 hover:ring-brand-blue hover:shadow-md"
          >
            <span className="flex h-20 w-20 shrink-0 items-center justify-center overflow-hidden rounded-2xl bg-surface">
              {brand.avatarUrl ? (
                <Image src={brand.avatarUrl} alt={`Foto de perfil ${brand.title}`} width={80} height={80} unoptimized className="h-full w-full rounded-full object-cover" />
              ) : (
                <Image src={assetUrl(brand.logoUrl)} alt={`Logo ${brand.title}`} width={80} height={80} unoptimized className="h-full w-full object-contain" />
              )}
            </span>
            <span className="min-w-0">
              <span className="block text-xs font-semibold uppercase tracking-wide text-brand-blue-dark">{brand.title}</span>
              <span className="mt-1 block text-xl font-extrabold text-brand-blue group-hover:underline">{brand.handle}</span>
              <span className="mt-1 block text-sm text-muted">{brand.text}</span>
            </span>
          </a>
        </Reveal>
      )}

      {highlight.enabled && (
        <Reveal delay={0.08} className="h-full">
          <div className="flex h-full flex-col justify-between gap-4 rounded-2xl bg-ink p-6 text-white shadow-sm">
            <div>
              <p className="text-sm font-semibold text-brand-green">Destaque</p>
              <p className="mt-2 text-xl font-bold">{highlight.title}</p>
              <p className="mt-2 text-sm text-white/80">{highlight.text}</p>
            </div>
            <a
              href={highlight.ctaUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex h-11 w-fit items-center rounded-xl bg-brand-green px-5 text-sm font-bold text-ink hover:bg-brand-green-dark hover:text-white"
            >
              {highlight.ctaLabel}
            </a>
          </div>
        </Reveal>
      )}
    </section>
  );
}
