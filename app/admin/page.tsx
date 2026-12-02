"use client";

import Link from "next/link";
import { useEffect, useState } from "react";
import { getBrowserSupabase } from "@/lib/supabase/browser";
import { totalVisitas } from "@/lib/visits";

type Counts = { vagasPendentes: number; empresasPendentes: number; vagasAbertas: number; candidaturas: number; visitas: number };

async function count(table: "jobs" | "companies" | "applications", status?: string): Promise<number> {
  const supabase = getBrowserSupabase();
  if (!supabase) return 0;
  const base = supabase.from(table).select("id", { count: "exact", head: true });
  const { count: n } = status ? await base.eq("status", status) : await base;
  return n ?? 0;
}

export default function AdminHome() {
  const [counts, setCounts] = useState<Counts | null>(null);

  useEffect(() => {
    Promise.all([
      count("jobs", "PENDING"),
      count("companies", "PENDENTE"),
      count("jobs", "APPROVED"),
      count("applications"),
      totalVisitas(),
    ]).then(([vagasPendentes, empresasPendentes, vagasAbertas, candidaturas, visitas]) =>
      setCounts({ vagasPendentes, empresasPendentes, vagasAbertas, candidaturas, visitas }),
    );
  }, []);

  const cards = [
    { label: "Vagas aguardando aprovação", value: counts?.vagasPendentes, href: "/admin/vagas/" },
    { label: "Empresas aguardando aprovação", value: counts?.empresasPendentes, href: "/admin/empresas/" },
    { label: "Vagas publicadas", value: counts?.vagasAbertas, href: "/admin/vagas/" },
    { label: "Candidaturas", value: counts?.candidaturas, href: "/admin/vagas/" },
    { label: "Visitas ao site", value: counts?.visitas, href: "/admin/" },
  ];

  return (
    <div className="flex flex-col gap-6">
      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        {cards.map((c) => (
          <Link key={c.label} href={c.href} className="rounded-2xl bg-white p-5 shadow-sm ring-1 ring-slate-200 transition hover:-translate-y-0.5 hover:ring-brand-green">
            <p className="text-xs font-medium text-muted">{c.label}</p>
            <p className="mt-2 text-3xl font-extrabold text-brand-blue-dark tabular-nums">{c.value ?? "…"}</p>
          </Link>
        ))}
      </div>

      <div className="grid gap-4 md:grid-cols-2">
        <Link href="/admin/conteudo/" className="rounded-2xl bg-brand-blue p-6 text-white shadow-sm transition hover:-translate-y-0.5 hover:bg-brand-blue-dark">
          <p className="text-lg font-bold">Conteúdo, cores e fotos</p>
          <p className="mt-1 text-sm text-white/80">Troque textos, cores do tema, foto de destaque e a marca @portofranco.online.</p>
        </Link>
        <Link href="/vagas/" className="rounded-2xl bg-white p-6 shadow-sm ring-1 ring-slate-200 transition hover:-translate-y-0.5 hover:ring-brand-green">
          <p className="text-lg font-bold text-ink">Ver o site</p>
          <p className="mt-1 text-sm text-muted">Confira como as vagas aparecem para os visitantes.</p>
        </Link>
      </div>
    </div>
  );
}
