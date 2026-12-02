"use client";

import Image from "next/image";
import Link from "next/link";
import { useEffect, useState } from "react";
import { BrandSpotlight } from "@/components/BrandSpotlight";
import { useSiteContent } from "@/components/ContentProvider";
import { EmptyState } from "@/components/EmptyState";
import { JobCard } from "@/components/JobCard";
import { Reveal } from "@/components/Reveal";
import { SearchForm } from "@/components/SearchForm";
import { StatsBar } from "@/components/StatsBar";
import { CATEGORY_OPTIONS, CITY_OPTIONS } from "@/lib/reference";
import { parseJobFilters } from "@/lib/search";
import { getFeaturedJobs, getPublicStats, searchJobs, type PublicStats } from "@/services/jobs";
import type { JobListItem } from "@/types/database";
import { ExampleChips } from "@/components/ExampleChips";

const ZERO_STATS: PublicStats = { jobs: 0, companies: 0, candidates: 0, applications: 0 };

function HomeContent() {
  const { content } = useSiteContent();
  const [stats, setStats] = useState<PublicStats>(ZERO_STATS);
  const [featured, setFeatured] = useState<JobListItem[]>([]);
  const [recent, setRecent] = useState<JobListItem[]>([]);

  useEffect(() => {
    getPublicStats().then(setStats);
    getFeaturedJobs(4).then(setFeatured);
    searchJobs(parseJobFilters({})).then((r) => setRecent(r.items.slice(0, 6)));
  }, []);

  const { hero } = content;

  return (
    <div className="flex flex-col gap-14">
      <section aria-labelledby="hero-titulo" className="relative overflow-hidden rounded-3xl bg-gradient-to-br from-brand-blue-dark via-brand-blue to-brand-blue px-5 py-10 text-white shadow-lg sm:px-10 sm:py-14">
        {hero.imageUrl && (
          <Image src={hero.imageUrl} alt="" fill unoptimized priority className="object-cover opacity-30" />
        )}
        <div aria-hidden="true" className="pointer-events-none absolute -right-16 -top-16 h-64 w-64 rounded-full bg-brand-green/30 blur-3xl" />
        <Reveal className="relative max-w-2xl">
          <p className="text-sm font-semibold uppercase tracking-widest text-brand-green">{hero.eyebrow}</p>
          <h1 id="hero-titulo" className="mt-3 text-3xl font-extrabold leading-tight sm:text-5xl">
            {hero.title}
          </h1>
          <p className="mt-4 text-base text-white/90 sm:text-lg">{hero.subtitle}</p>
        </Reveal>
        <Reveal delay={0.1} className="relative mt-8 max-w-3xl">
          <SearchForm />
        </Reveal>
        <Reveal delay={0.15} className="relative mt-4">
          <ExampleChips />
        </Reveal>
        <Reveal delay={0.2} className="relative mt-6 flex flex-wrap gap-3">
          <Link href="/cadastro/" className="rounded-xl bg-brand-green px-5 py-3 text-sm font-bold text-ink transition hover:bg-brand-green-dark hover:text-white">
            Quero uma vaga
          </Link>
          <Link href="/cadastro/?perfil=empresa" className="rounded-xl border border-white/40 px-5 py-3 text-sm font-bold text-white transition hover:bg-white/10">
            Sou empresa e quero receber currículos
          </Link>
        </Reveal>
      </section>

      <Reveal>
        <StatsBar stats={stats} />
      </Reveal>

      {featured.length > 0 && (
        <section aria-labelledby="destaques-titulo" className="flex flex-col gap-5">
          <h2 id="destaques-titulo" className="text-2xl font-extrabold text-ink">Vagas em destaque</h2>
          <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
            {featured.map((job, i) => (
              <Reveal key={job.id} delay={i * 0.06}>
                <JobCard job={job} />
              </Reveal>
            ))}
          </div>
        </section>
      )}

      <section aria-labelledby="recentes-titulo" className="flex flex-col gap-5">
        <div className="flex items-end justify-between gap-4">
          <h2 id="recentes-titulo" className="text-2xl font-extrabold text-ink">Vagas recentes</h2>
          <Link href="/vagas/" className="text-sm font-semibold text-brand-blue-dark hover:underline">Ver todas</Link>
        </div>
        {recent.length > 0 ? (
          <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
            {recent.map((job, i) => (
              <Reveal key={job.id} delay={i * 0.05}>
                <JobCard job={job} />
              </Reveal>
            ))}
          </div>
        ) : (
          <EmptyState
            title="Nenhuma vaga publicada no momento"
            text="As vagas aparecem aqui assim que forem aprovadas pela equipe. Volte em breve."
          />
        )}
      </section>

      <BrandSpotlight brand={content.brand} highlight={content.highlight} />

      <section aria-labelledby="categorias-titulo" className="flex flex-col gap-5">
        <h2 id="categorias-titulo" className="text-2xl font-extrabold text-ink">Categorias</h2>
        <ul className="grid grid-cols-2 gap-2 sm:grid-cols-4">
          {CATEGORY_OPTIONS.map((c, i) => (
            <li key={c.slug}>
              <Reveal delay={i * 0.02}>
                <Link href={`/vagas/?categoria=${c.slug}`} className="block rounded-xl border border-slate-200 bg-white px-4 py-3 text-sm font-semibold text-ink transition hover:-translate-y-0.5 hover:border-brand-green hover:shadow-sm">
                  {c.name}
                </Link>
              </Reveal>
            </li>
          ))}
        </ul>
      </section>

      <section aria-labelledby="cidades-titulo" className="flex flex-col gap-5">
        <h2 id="cidades-titulo" className="text-2xl font-extrabold text-ink">Cidades da região</h2>
        <ul className="flex flex-wrap gap-2">
          {CITY_OPTIONS.map((c) => (
            <li key={c.slug}>
              <Link href={`/vagas/?cidade=${c.slug}`} className="inline-flex rounded-full border border-slate-200 bg-white px-4 py-2 text-sm font-medium text-ink hover:border-brand-blue">
                {c.name}
              </Link>
            </li>
          ))}
        </ul>
      </section>

      <section aria-labelledby="comofunciona-titulo" className="flex flex-col gap-6">
        <div>
          <p className="text-sm font-semibold uppercase tracking-widest text-brand-blue-dark">Como funciona</p>
          <h2 id="comofunciona-titulo" className="mt-1 text-2xl font-extrabold text-ink">Escolha o seu caminho</h2>
        </div>
        <div className="grid gap-5 md:grid-cols-2">
          <Reveal>
            <article className="flex h-full flex-col gap-4 rounded-2xl bg-white p-6 shadow-sm ring-1 ring-slate-200 transition hover:-translate-y-1 hover:shadow-md">
              <p className="text-sm font-semibold text-brand-blue-dark">Para quem procura emprego</p>
              <h3 className="text-xl font-bold text-ink">Encontre a vaga certa em minutos</h3>
              <ol className="flex flex-col gap-2 text-sm text-ink">
                <li><span className="font-bold text-brand-green-dark">1.</span> Crie sua conta grátis</li>
                <li><span className="font-bold text-brand-green-dark">2.</span> Envie seu currículo em PDF (privado)</li>
                <li><span className="font-bold text-brand-green-dark">3.</span> Candidate-se com um clique</li>
              </ol>
              <Link href="/cadastro/" className="mt-auto inline-flex h-12 items-center justify-center rounded-xl bg-brand-green text-sm font-bold text-ink hover:bg-brand-green-dark hover:text-white">
                Criar conta grátis
              </Link>
            </article>
          </Reveal>
          <Reveal delay={0.08}>
            <article className="flex h-full flex-col gap-4 rounded-2xl bg-ink p-6 text-white shadow-sm ring-1 ring-ink transition hover:-translate-y-1 hover:shadow-md">
              <p className="text-sm font-semibold text-brand-green">Para empresas</p>
              <h3 className="text-xl font-bold">Receba currículos da sua região</h3>
              <ol className="flex flex-col gap-2 text-sm text-white/90">
                <li><span className="font-bold text-brand-green">1.</span> Cadastre sua empresa (leva 3 minutos)</li>
                <li><span className="font-bold text-brand-green">2.</span> A equipe aprova em até 1 dia útil</li>
                <li><span className="font-bold text-brand-green">3.</span> Publique vagas e veja os candidatos</li>
              </ol>
              <Link href="/cadastro/?perfil=empresa" className="mt-auto inline-flex h-12 items-center justify-center rounded-xl bg-brand-green text-sm font-bold text-ink hover:bg-brand-green-dark hover:text-white">
                Cadastrar minha empresa
              </Link>
            </article>
          </Reveal>
        </div>
      </section>
    </div>
  );
}

export default function HomePage() {
  return <HomeContent />;
}
