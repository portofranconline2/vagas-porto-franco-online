"use client";

import Link from "next/link";
import { useEffect, useState, type FormEvent } from "react";
import { getBrowserSupabase } from "@/lib/supabase/browser";

const field = "h-12 w-full rounded-xl border border-slate-200 bg-white px-4 text-base text-ink focus:border-brand-blue";
const label = "text-xs font-semibold uppercase tracking-wide text-muted";

/** Tela aberta pelo link do e-mail de recuperação: o usuário define a nova senha. */
export default function RedefinirSenhaPage() {
  const [pronto, setPronto] = useState<boolean | null>(null);
  const [aviso, setAviso] = useState<{ tipo: "ok" | "erro"; texto: string } | null>(null);
  const [concluido, setConcluido] = useState(false);

  useEffect(() => {
    document.title = "Nova senha | Vagas Porto Franco Online";
    const supabase = getBrowserSupabase();
    if (!supabase) {
      setPronto(false);
      return;
    }
    // O Supabase lê o link do e-mail (na própria URL) e cria a sessão de recuperação.
    const { data } = supabase.auth.onAuthStateChange((_evento, session) => {
      if (session) setPronto(true);
    });
    supabase.auth.getSession().then(({ data: s }) => {
      setPronto((current) => (current === true ? true : s.session ? true : current === null ? false : current));
    });
    return () => data.subscription.unsubscribe();
  }, []);

  async function salvar(e: FormEvent<HTMLFormElement>) {
    e.preventDefault();
    const supabase = getBrowserSupabase();
    if (!supabase) return;
    const form = new FormData(e.currentTarget);
    const nova = String(form.get("nova") ?? "");
    const confirma = String(form.get("confirma") ?? "");
    if (nova.length < 8) {
      setAviso({ tipo: "erro", texto: "A nova senha precisa ter pelo menos 8 caracteres." });
      return;
    }
    if (nova !== confirma) {
      setAviso({ tipo: "erro", texto: "As duas senhas não são iguais." });
      return;
    }
    const { error } = await supabase.auth.updateUser({ password: nova });
    if (error) {
      setAviso({ tipo: "erro", texto: error.message });
      return;
    }
    setConcluido(true);
    await supabase.auth.signOut();
  }

  return (
    <div className="mx-auto flex max-w-md flex-col gap-6 rounded-2xl bg-white p-6 shadow-sm ring-1 ring-slate-200 sm:p-8">
      <div>
        <h1 className="text-2xl font-extrabold text-ink">Criar nova senha</h1>
        <p className="mt-1 text-sm text-muted">Digite a nova senha duas vezes. Ela precisa ter pelo menos 8 caracteres.</p>
      </div>

      {pronto === null && <p className="text-sm text-muted">Verificando o link…</p>}

      {pronto === false && (
        <div className="flex flex-col gap-3 rounded-xl bg-amber-50 p-4 text-sm text-amber-900">
          <p>Este link não é válido ou já expirou. Peça um novo e-mail de recuperação e abra a mensagem logo em seguida.</p>
          <Link href="/entrar/" className="font-semibold underline">Voltar para o login</Link>
        </div>
      )}

      {pronto === true && !concluido && (
        <>
          {aviso && (
            <p role="alert" className="rounded-lg bg-red-50 px-4 py-3 text-sm font-medium text-red-900">{aviso.texto}</p>
          )}
          <form onSubmit={salvar} className="flex flex-col gap-4">
            <div className="flex flex-col gap-1.5"><label className={label} htmlFor="nova">Nova senha</label>
              <input id="nova" name="nova" type="password" minLength={8} required autoComplete="new-password" className={field} /></div>
            <div className="flex flex-col gap-1.5"><label className={label} htmlFor="confirma">Repita a nova senha</label>
              <input id="confirma" name="confirma" type="password" minLength={8} required autoComplete="new-password" className={field} /></div>
            <button type="submit" className="h-12 rounded-xl bg-brand-blue text-base font-bold text-white hover:bg-brand-blue-dark">Salvar nova senha</button>
          </form>
        </>
      )}

      {concluido && (
        <div className="flex flex-col gap-3 rounded-xl bg-emerald-50 p-4 text-sm text-emerald-900">
          <p className="font-semibold">Senha criada com sucesso.</p>
          <Link href="/entrar/" className="inline-flex h-12 items-center justify-center rounded-xl bg-brand-blue font-bold text-white">Entrar com a nova senha</Link>
        </div>
      )}
    </div>
  );
}
