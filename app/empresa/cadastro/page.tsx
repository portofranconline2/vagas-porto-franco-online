"use client";

import { caminhoComBase } from "@/lib/base-path";

import { useRouter, useSearchParams } from "next/navigation";
import { Suspense, useEffect, useState, type FormEvent } from "react";
import { registerCompanyAction } from "@/app/empresa/actions";
import { useRequireRole } from "@/lib/use-require-role";
import { getCities, type CityRow } from "@/services/cities";
import { ExampleBox } from "@/components/ExampleBox";

const ERROS: Record<string, string> = {
  "razao-social": "Informe a razão social.",
  "nome-fantasia": "Informe o nome fantasia.",
  cnpj: "CNPJ inválido. Informe os 14 números.",
  cidade: "Escolha a cidade.",
  responsavel: "Informe o nome do responsável.",
  "ja-tem-empresa": "Esta conta já tem uma empresa cadastrada.",
  servico: "Serviço indisponível no momento.",
  "nao-foi-possivel": "Não foi possível cadastrar agora. Tente novamente.",
};

const field = "h-12 w-full rounded-xl border border-slate-200 bg-white px-4 text-base text-ink focus:border-brand-blue";
const label = "text-xs font-semibold uppercase tracking-wide text-muted";

function EmpresaCadastroContent() {
  useRequireRole(["candidate", "company"], "/empresa/cadastro/");
  const params = useSearchParams();
  const router = useRouter();
  const erro = params.get("erro") ?? undefined;
  const ok = params.get("ok") ?? undefined;
  const msg = erro ? ERROS[erro] ?? erro : undefined;
  const [cities, setCities] = useState<CityRow[]>([]);
  const [sending, setSending] = useState(false);

  useEffect(() => {
    document.title = "Cadastro de empresa | Vagas Porto Franco Online";
    getCities().then(setCities);
  }, []);

  async function onSubmit(e: FormEvent<HTMLFormElement>) {
    e.preventDefault();
    setSending(true);
    const destino = await registerCompanyAction(new FormData(e.currentTarget));
    router.push(caminhoComBase(destino));
  }

  return (
    <div className="mx-auto flex max-w-2xl flex-col gap-6 rounded-2xl bg-white p-6 shadow-sm ring-1 ring-slate-200 sm:p-8">
      <div>
        <p className="text-xs font-semibold uppercase tracking-widest text-brand-blue-dark">Para empresas</p>
        <h1 className="mt-1 text-2xl font-extrabold text-ink">Cadastre sua empresa e receba currículos</h1>
        <p className="mt-2 text-sm text-muted">Em 3 passos:</p>
        <ol className="mt-2 grid gap-2 sm:grid-cols-3">
          <li className="rounded-xl bg-surface p-3 text-sm"><span className="font-bold text-brand-blue-dark">1.</span> Preencha os dados da empresa</li>
          <li className="rounded-xl bg-surface p-3 text-sm"><span className="font-bold text-brand-blue-dark">2.</span> A equipe confere em até 1 dia útil</li>
          <li className="rounded-xl bg-surface p-3 text-sm"><span className="font-bold text-brand-blue-dark">3.</span> Publique vagas e receba currículos</li>
        </ol>
      </div>

      {ok === "conta" && <p role="status" className="rounded-lg bg-emerald-50 px-4 py-3 text-sm font-medium text-emerald-900">Conta criada! Agora cadastre os dados da sua empresa.</p>}
      {msg && <p role="alert" className="rounded-lg bg-red-50 px-4 py-3 text-sm font-medium text-red-900">{msg}</p>}

      <ExampleBox title="como preencher (empresa fictícia)">
        <ul className="grid gap-1.5 sm:grid-cols-2">
          <li><span className="text-muted">Razão social:</span> Mercado Silva Comércio Ltda</li>
          <li><span className="text-muted">Nome fantasia:</span> Mercado Silva</li>
          <li><span className="text-muted">CNPJ:</span> 12.345.678/0001-90</li>
          <li><span className="text-muted">Cidade:</span> Porto Franco - MA</li>
          <li><span className="text-muted">Responsável:</span> Maria Silva</li>
          <li><span className="text-muted">Cargo:</span> Proprietária</li>
        </ul>
      </ExampleBox>

      <form onSubmit={onSubmit} className="grid gap-4 sm:grid-cols-2">
        <div className="flex flex-col gap-1.5 sm:col-span-2"><label className={label} htmlFor="legal_name">Razão social</label>
          <input id="legal_name" name="legal_name" required maxLength={150} placeholder="Ex.: Comércio Silva Ltda" className={field} /></div>
        <div className="flex flex-col gap-1.5 sm:col-span-2"><label className={label} htmlFor="trade_name">Nome fantasia</label>
          <input id="trade_name" name="trade_name" required maxLength={120} placeholder="Ex.: Mercado Silva" className={field} /></div>
        <div className="flex flex-col gap-1.5"><label className={label} htmlFor="cnpj">CNPJ (só números)</label>
          <input id="cnpj" name="cnpj" required inputMode="numeric" maxLength={18} placeholder="00.000.000/0000-00" className={field} /></div>
        <div className="flex flex-col gap-1.5"><label className={label} htmlFor="city_id">Cidade</label>
          <select id="city_id" name="city_id" required className={field}>
            <option value="">Escolha</option>
            {cities.map((c) => <option key={c.id} value={c.id}>{c.name} - {c.state}</option>)}
          </select></div>
        <div className="flex flex-col gap-1.5"><label className={label} htmlFor="responsible_name">Responsável</label>
          <input id="responsible_name" name="responsible_name" required maxLength={120} className={field} /></div>
        <div className="flex flex-col gap-1.5"><label className={label} htmlFor="responsible_role">Cargo do responsável</label>
          <input id="responsible_role" name="responsible_role" maxLength={80} placeholder="Ex.: Proprietário, RH" className={field} /></div>
        <button type="submit" disabled={sending} className="h-12 rounded-xl bg-brand-blue text-base font-bold text-white hover:bg-brand-blue-dark disabled:opacity-60 sm:col-span-2">
          {sending ? "Enviando…" : "Enviar para análise"}
        </button>
      </form>
    </div>
  );
}

export default function EmpresaCadastroPage() {
  return (
    <Suspense fallback={<p className="text-sm text-muted">Carregando…</p>}>
      <EmpresaCadastroContent />
    </Suspense>
  );
}
