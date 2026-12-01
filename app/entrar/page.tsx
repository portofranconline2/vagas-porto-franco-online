import type { Metadata } from "next";
import Link from "next/link";
import { signInAction } from "@/app/entrar/actions";

export const metadata: Metadata = {
  title: "Entrar",
  robots: { index: false, follow: false },
};

const MENSAGENS: Record<string, string> = {
  dados: "Informe e-mail e senha.",
  credenciais: "E-mail ou senha incorretos.",
  "sem-permissao": "Esta conta não tem permissão para esta área.",
  login: "Entre para acessar esta área.",
  candidatura: "Entre ou crie sua conta para se candidatar à vaga.",
  "confirmar-email": "Enviamos um link de confirmação para o seu e-mail. Confirme e depois entre aqui.",
  configuracao: "Serviço indisponível no momento.",
};

export default async function EntrarPage({
  searchParams,
}: {
  searchParams: Promise<{ motivo?: string; next?: string; vaga?: string }>;
}) {
  const { motivo, next, vaga } = await searchParams;
  const aviso = motivo ? MENSAGENS[motivo] : undefined;
  const destino = next ?? (vaga ? `/vagas/${vaga}` : undefined);

  return (
    <div className="mx-auto flex max-w-md flex-col gap-6 rounded-2xl bg-white p-6 shadow-sm ring-1 ring-slate-200 sm:p-8">
      <div>
        <h1 className="text-2xl font-extrabold text-ink">Entrar</h1>
        <p className="mt-1 text-sm text-muted">Acesse sua conta para continuar.</p>
      </div>

      {aviso && (
        <p role="alert" className="rounded-lg bg-amber-50 px-4 py-3 text-sm text-amber-900">{aviso}</p>
      )}

      <form action={signInAction} className="flex flex-col gap-4">
        {destino && <input type="hidden" name="next" value={destino} />}
        <div className="flex flex-col gap-1.5">
          <label htmlFor="email" className="text-sm font-semibold text-ink">E-mail</label>
          <input id="email" name="email" type="email" required autoComplete="email" maxLength={120}
            className="h-12 rounded-xl border border-slate-200 bg-surface px-4 text-base focus:border-brand-blue focus:bg-white" />
        </div>
        <div className="flex flex-col gap-1.5">
          <label htmlFor="password" className="text-sm font-semibold text-ink">Senha</label>
          <input id="password" name="password" type="password" required autoComplete="current-password"
            className="h-12 rounded-xl border border-slate-200 bg-surface px-4 text-base focus:border-brand-blue focus:bg-white" />
        </div>
        <button type="submit" className="h-12 rounded-xl bg-brand-blue text-base font-bold text-white transition hover:bg-brand-blue-dark">
          Entrar
        </button>
      </form>

      <p className="text-center text-sm text-muted">
        Não tem conta? <Link href="/cadastro" className="font-semibold text-brand-blue-dark hover:underline">Criar conta de candidato</Link>
      </p>
    </div>
  );
}
