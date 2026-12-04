"use client";

import { caminhoComBase } from "@/lib/base-path";

import Link from "next/link";
import { useRouter, useSearchParams } from "next/navigation";
import { Suspense, useEffect, useState, type FormEvent } from "react";
import { signUpCandidateAction } from "@/app/cadastro/actions";
import { getCities, type CityRow } from "@/services/cities";

const ERROS: Record<string, string> = {
  nome: "Informe seu nome completo.",
  email: "Informe um e-mail válido.",
  senha: "A senha precisa ter pelo menos 8 caracteres.",
  servico: "Serviço indisponível no momento.",
};

const field = "h-12 w-full rounded-xl border border-slate-200 bg-white px-4 text-base text-ink focus:border-brand-blue";
const label = "text-xs font-semibold uppercase tracking-wide text-muted";

function CadastroContent() {
  const params = useSearchParams();
  const router = useRouter();
  const erro = params.get("erro") ?? undefined;
  const msg = erro ? ERROS[erro] ?? erro : undefined;
  const perfil = params.get("perfil") === "empresa" ? "empresa" : "candidato";
  const ehEmpresa = perfil === "empresa";
  const [sending, setSending] = useState(false);
  const [cities, setCities] = useState<CityRow[]>([]);

  useEffect(() => {
    document.title = ehEmpresa ? "Criar conta de empresa | Vagas Porto Franco Online" : "Criar conta | Vagas Porto Franco Online";
    getCities().then(setCities);
  }, [ehEmpresa]);

  async function onSubmit(e: FormEvent<HTMLFormElement>) {
    e.preventDefault();
    setSending(true);
    const proximo = await signUpCandidateAction(new FormData(e.currentTarget));
    router.push(caminhoComBase(proximo));
  }

  return (
    <div className="mx-auto flex max-w-xl flex-col gap-6 rounded-2xl bg-white p-6 shadow-sm ring-1 ring-slate-200 sm:p-8">
      <div>
        <h1 className="text-2xl font-extrabold text-ink">{ehEmpresa ? "Criar conta da empresa" : "Criar conta"}</h1>
        <p className="mt-1 text-sm text-muted">
          {ehEmpresa
            ? "Leva 1 minuto. Em seguida você cadastra sua empresa e começa a receber currículos."
            : "Leva 1 minuto. Depois você se candidata às vagas com um clique."}
        </p>
      </div>

      <div role="tablist" aria-label="Tipo de conta" className="grid grid-cols-2 gap-2 rounded-2xl bg-surface p-1.5">
        <Link
          href="/cadastro/"
          role="tab"
          aria-selected={!ehEmpresa}
          className={`flex h-12 items-center justify-center rounded-xl text-sm font-bold transition ${!ehEmpresa ? "bg-white text-brand-blue-dark shadow-sm" : "text-muted hover:text-ink"}`}
        >
          Quero uma vaga
        </Link>
        <Link
          href="/cadastro/?perfil=empresa"
          role="tab"
          aria-selected={ehEmpresa}
          className={`flex h-12 items-center justify-center rounded-xl text-sm font-bold transition ${ehEmpresa ? "bg-white text-brand-blue-dark shadow-sm" : "text-muted hover:text-ink"}`}
        >
          Sou empresa
        </Link>
      </div>

      {msg && <p role="alert" className="rounded-lg bg-red-50 px-4 py-3 text-sm font-medium text-red-900">{msg}</p>}

      <form onSubmit={onSubmit} className="grid gap-4 sm:grid-cols-2">
        <input type="hidden" name="perfil" value={perfil} />
        <div className="flex flex-col gap-1.5 sm:col-span-2"><label className={label} htmlFor="full_name">{ehEmpresa ? "Seu nome (responsável)" : "Nome completo"}</label>
          <input id="full_name" name="full_name" required maxLength={120} autoComplete="name" className={field} /></div>
        <div className="flex flex-col gap-1.5 sm:col-span-2"><label className={label} htmlFor="email">E-mail</label>
          <input id="email" name="email" type="email" required maxLength={120} autoComplete="email" className={field} /></div>
        <div className="flex flex-col gap-1.5 sm:col-span-2"><label className={label} htmlFor="password">Senha (mínimo 8 caracteres)</label>
          <input id="password" name="password" type="password" required minLength={8} autoComplete="new-password" className={field} /></div>
        <div className="flex flex-col gap-1.5"><label className={label} htmlFor="phone">Telefone</label>
          <input id="phone" name="phone" type="tel" maxLength={20} autoComplete="tel" className={field} /></div>
        <div className="flex flex-col gap-1.5"><label className={label} htmlFor="whatsapp">WhatsApp</label>
          <input id="whatsapp" name="whatsapp" type="tel" maxLength={20} className={field} /></div>
        <div className="flex flex-col gap-1.5 sm:col-span-2"><label className={label} htmlFor="city_id">{ehEmpresa ? "Cidade da empresa" : "Cidade"}</label>
          <select id="city_id" name="city_id" className={field}>
            <option value="">Escolha sua cidade</option>
            {cities.map((c) => <option key={c.id} value={c.id}>{c.name} - {c.state}</option>)}
          </select></div>

        <p className="text-xs text-muted sm:col-span-2">
          Ao criar a conta você concorda com os <Link href="/termos/" className="font-semibold text-brand-blue-dark hover:underline">Termos de Uso</Link> e a <Link href="/privacidade/" className="font-semibold text-brand-blue-dark hover:underline">Política de Privacidade</Link>.
        </p>
        <button type="submit" disabled={sending} className="h-12 rounded-xl bg-brand-green text-base font-bold text-ink transition hover:bg-brand-green-dark hover:text-white disabled:opacity-60 sm:col-span-2">
          {sending ? "Criando conta…" : ehEmpresa ? "Criar conta e cadastrar empresa" : "Criar conta"}
        </button>
      </form>

      <p className="text-sm text-muted">Já tem conta? <Link href={ehEmpresa ? "/entrar/?next=/empresa/cadastro/" : "/entrar/"} className="font-semibold text-brand-blue-dark hover:underline">Entrar</Link></p>
    </div>
  );
}

export default function CadastroPage() {
  return (
    <Suspense fallback={<p className="text-sm text-muted">Carregando…</p>}>
      <CadastroContent />
    </Suspense>
  );
}
