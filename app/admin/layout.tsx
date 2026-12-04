"use client";

import Link from "next/link";
import { caminhoComBase } from "@/lib/base-path";
import { useRouter } from "next/navigation";
import type { ReactNode } from "react";
import { signOutAction } from "@/app/entrar/actions";
import { useRequireRole } from "@/lib/use-require-role";

const LINKS = [
  { href: "/admin/", label: "Início" },
  { href: "/admin/conteudo/", label: "Conteúdo e marca" },
  { href: "/admin/vagas/", label: "Vagas" },
  { href: "/admin/vagas/nova/", label: "Nova vaga" },
  { href: "/admin/empresas/", label: "Empresas" },
  { href: "/admin/candidatos/", label: "Candidatos" },
  { href: "/admin/perfil/", label: "Meu perfil" },
];

export default function AdminLayout({ children }: { children: ReactNode }) {
  const user = useRequireRole(["admin"], "/admin/");
  const router = useRouter();

  if (!user) return <p className="text-sm text-muted">Verificando acesso…</p>;

  async function sair() {
    router.push(caminhoComBase(await signOutAction()));
  }

  return (
    <div className="flex flex-col gap-6">
      <div className="flex flex-wrap items-center justify-between gap-3 rounded-2xl bg-ink px-5 py-4 text-white">
        <div>
          <p className="text-xs font-semibold uppercase tracking-widest text-brand-green">Painel administrativo</p>
          <p className="text-sm text-white/80">{user.email}</p>
        </div>
        <button type="button" onClick={sair} className="rounded-lg border border-white/30 px-3 py-2 text-sm font-semibold hover:bg-white/10">
          Sair
        </button>
      </div>

      <nav aria-label="Painel" className="flex flex-wrap gap-2">
        {LINKS.map((l) => (
          <Link key={l.href} href={l.href} className="rounded-full border border-slate-200 bg-white px-4 py-2 text-sm font-semibold text-ink hover:border-brand-blue">
            {l.label}
          </Link>
        ))}
      </nav>

      {children}
    </div>
  );
}
