"use client";

import { caminhoComBase } from "@/lib/base-path";

import Link from "next/link";
import { useRouter, useSearchParams } from "next/navigation";
import { Suspense, useEffect, useState, type FormEvent } from "react";
import { continuarAposConfirmacaoAction, entrarComGoogleAction, pedirRecuperacaoAction, reenviarConfirmacaoAction, signInAction } from "@/app/entrar/actions";

const MENSAGENS: Record<string, string> = {
  dados: "Informe e-mail e senha.",
  credenciais: "E-mail ou senha incorretos.",
  "sem-permissao": "Esta conta não tem permissão para esta área.",
  login: "Entre para acessar esta área.",
  candidatura: "Entre ou crie sua conta para se candidatar à vaga.",
  "confirmar-email": "Enviamos um link de confirmação para o seu e-mail. Abra o link e depois entre aqui.",
  "email-confirmado": "E-mail confirmado! Concluindo o seu cadastro…",
  google: "Entrando com Google…",
  "nao-confirmado": "Seu e-mail ainda não foi confirmado. Abra o link que enviamos (veja também a caixa de spam) ou peça um novo abaixo.",
  "link-expirado": "Este link de confirmação expirou ou já foi usado. Peça um novo e-mail abaixo.",
  configuracao: "Serviço indisponível no momento.",
};

/** Motivos em que faz sentido pedir um novo e-mail de confirmação. */
const PEDE_REENVIO = ["confirmar-email", "nao-confirmado", "link-expirado"];

function EntrarContent() {
  const params = useSearchParams();
  const router = useRouter();
  const motivo = params.get("motivo") ?? "";
  const next = params.get("next") ?? undefined;
  const vaga = params.get("vaga") ?? undefined;
  const destino = next ?? (vaga ? `/vaga/?s=${vaga}` : undefined);
  const aviso = MENSAGENS[motivo];
  const [sending, setSending] = useState(false);
  const [retorno, setRetorno] = useState<string | null>(null);

  // Abriu o link do e-mail: a sessão já existe, então o cadastro é concluído e o usuário segue para a área dele.
  useEffect(() => {
    if (motivo !== "email-confirmado" && motivo !== "google") return;
    let alive = true;
    continuarAposConfirmacaoAction().then((caminho) => {
      if (alive) router.replace(caminhoComBase(caminho));
    });
    return () => {
      alive = false;
    };
  }, [motivo, router]);

  async function entrarGoogle() {
    setRetorno(await entrarComGoogleAction());
  }

  async function reenviar() {
    const email = (document.getElementById("email") as HTMLInputElement | null)?.value ?? "";
    setRetorno(await reenviarConfirmacaoAction(email));
  }

  async function onSubmit(e: FormEvent<HTMLFormElement>) {
    e.preventDefault();
    setSending(true);
    const form = new FormData(e.currentTarget);
    if (destino) form.set("next", destino);
    const proximo = await signInAction(form);
    router.push(caminhoComBase(proximo));
  }

  return (
    <div className="mx-auto flex max-w-md flex-col gap-6 rounded-2xl bg-white p-6 shadow-sm ring-1 ring-slate-200 sm:p-8">
      <div>
        <h1 className="text-2xl font-extrabold text-ink">Entrar</h1>
        <p className="mt-1 text-sm text-muted">Acesse sua conta para continuar.</p>
      </div>

      {aviso && (
        <p role="alert" className="rounded-lg bg-amber-50 px-4 py-3 text-sm text-amber-900">{aviso}</p>
      )}

      <button type="button" onClick={entrarGoogle} className="flex h-12 items-center justify-center gap-3 rounded-xl border border-[#30372f] bg-white/5 text-base font-bold text-white transition hover:bg-white/10">
        <svg viewBox="0 0 24 24" className="h-5 w-5" aria-hidden="true"><path fill="#EA4335" d="M12 10.2v3.9h5.5c-.2 1.3-1.6 3.9-5.5 3.9-3.3 0-6-2.7-6-6.1s2.7-6.1 6-6.1c1.9 0 3.1.8 3.8 1.5l2.6-2.5C16.8 3.4 14.6 2.5 12 2.5 6.8 2.5 2.6 6.7 2.6 12s4.2 9.5 9.4 9.5c5.4 0 9-3.8 9-9.2 0-.6-.1-1.1-.2-1.6H12z"/></svg>
        Continuar com Google
      </button>
      <div className="flex items-center gap-3 text-xs uppercase tracking-widest text-muted"><span className="h-px flex-1 bg-[#30372f]" />ou<span className="h-px flex-1 bg-[#30372f]" /></div>

      <form onSubmit={onSubmit} className="flex flex-col gap-4">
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
        <button type="submit" disabled={sending} className="h-12 rounded-xl bg-brand-blue text-base font-bold text-white transition hover:bg-brand-blue-dark disabled:opacity-60">
          {sending ? "Entrando…" : "Entrar"}
        </button>
      </form>

      <button type="button" onClick={async () => setRetorno(await pedirRecuperacaoAction((document.getElementById("email") as HTMLInputElement | null)?.value ?? ""))} className="text-center text-sm font-semibold text-brand-blue-dark hover:underline">
        Esqueci minha senha
      </button>
      {retorno && !PEDE_REENVIO.includes(motivo) && <p role="status" className="text-center text-sm text-ink">{retorno}</p>}

      {PEDE_REENVIO.includes(motivo) && (
        <div className="flex flex-col gap-2 rounded-xl bg-surface p-4 text-sm">
          <p className="text-muted">Digite o e-mail do cadastro acima e peça um novo link de confirmação.</p>
          <button type="button" onClick={reenviar} className="h-11 rounded-xl border border-brand-blue font-semibold text-brand-blue-dark hover:bg-white">
            Reenviar e-mail de confirmação
          </button>
          {retorno && <p role="status" className="text-sm text-ink">{retorno}</p>}
        </div>
      )}

      <div className="flex flex-col gap-2 rounded-xl bg-surface p-4 text-center text-sm text-muted">
        <p>Não tem conta? <Link href="/cadastro/" className="font-semibold text-brand-blue-dark hover:underline">Quero uma vaga (candidato)</Link></p>
        <p>É empresa? <Link href="/cadastro/?perfil=empresa" className="font-semibold text-brand-blue-dark hover:underline">Cadastrar empresa e receber currículos</Link></p>
      </div>
    </div>
  );
}

export default function EntrarPage() {
  return (
    <Suspense fallback={<p className="text-sm text-muted">Carregando…</p>}>
      <EntrarContent />
    </Suspense>
  );
}
