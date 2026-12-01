import type { Metadata } from "next";
import Link from "next/link";
import { EmptyState } from "@/components/EmptyState";

export const metadata: Metadata = {
  title: "Cadastro de candidato",
  robots: { index: false, follow: false },
};

/** Placeholder: o cadastro com autenticação Supabase ainda não foi implementado nesta etapa. */
export default function CadastroPage() {
  return (
    <EmptyState
      title="Cadastro de candidato em desenvolvimento"
      text="O cadastro, o perfil e o envio de currículo serão liberados na próxima etapa. Enquanto isso, você já pode pesquisar as vagas abertas."
      action={<Link href="/vagas" className="rounded-lg bg-brand-blue px-4 py-2 text-sm font-semibold text-white">Ver vagas abertas</Link>}
    />
  );
}
