import type { Metadata } from "next";
import { EmptyState } from "@/components/EmptyState";

export const metadata: Metadata = {
  title: "Cadastro de empresa",
  description: "Cadastre sua empresa no Vagas Porto Franco Online e publique vagas em Porto Franco e região.",
  alternates: { canonical: "/empresa/cadastro" },
};

/** Placeholder: o cadastro de empresa com aprovação administrativa será a próxima etapa. */
export default function EmpresaCadastroPage() {
  return (
    <EmptyState
      title="Cadastro de empresas em breve"
      text="Em breve você poderá cadastrar sua empresa, enviar a documentação e publicar vagas após a aprovação da equipe."
    />
  );
}
