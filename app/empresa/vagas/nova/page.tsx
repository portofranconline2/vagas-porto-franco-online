"use client";

import { caminhoComBase } from "@/lib/base-path";

import { useRouter, useSearchParams } from "next/navigation";
import { Suspense, useEffect, useState, type FormEvent } from "react";
import { createJobAction } from "@/app/empresa/actions";
import { CATEGORY_OPTIONS, CITY_OPTIONS } from "@/lib/reference";
import { CONTRACT_OPTIONS, WORK_MODEL_OPTIONS } from "@/lib/search";
import { useRequireRole } from "@/lib/use-require-role";
import { ExampleBox } from "@/components/ExampleBox";
import { VagaInteligente } from "@/components/VagaInteligente";

const field = "h-11 w-full rounded-xl border border-slate-200 bg-white px-3 text-sm text-ink focus:border-brand-blue";
const area = "rounded-xl border border-slate-200 bg-white p-3 text-sm text-ink focus:border-brand-blue";
const label = "text-xs font-semibold uppercase tracking-wide text-muted";

function NovaVagaContent() {
  useRequireRole(["company"], "/empresa/vagas/nova/");
  const params = useSearchParams();
  const router = useRouter();
  const erro = params.get("erro") ?? undefined;
  const hoje = new Date().toISOString().slice(0, 10);
  const [sending, setSending] = useState(false);

  useEffect(() => {
    document.title = "Publicar vaga | Vagas Porto Franco Online";
  }, []);

  async function onSubmit(e: FormEvent<HTMLFormElement>) {
    e.preventDefault();
    setSending(true);
    const destino = await createJobAction(new FormData(e.currentTarget));
    router.push(caminhoComBase(destino));
  }

  return (
    <div className="mx-auto flex max-w-3xl flex-col gap-6 rounded-2xl bg-white p-6 shadow-sm ring-1 ring-slate-200 sm:p-8">
      <div>
        <h1 className="text-2xl font-extrabold text-ink">Publicar nova vaga</h1>
        <p className="mt-1 text-sm text-muted">Depois de enviar, a equipe analisa a vaga. Ela aparece no site só depois da aprovação.</p>
      </div>

      {erro && <p role="alert" className="rounded-lg bg-red-50 px-4 py-3 text-sm font-medium text-red-900">{erro}</p>}

      <ExampleBox title="uma vaga preenchida">
        <ul className="grid gap-1.5">
          <li><span className="text-muted">Título:</span> Auxiliar administrativo</li>
          <li><span className="text-muted">Cidade e contratação:</span> Porto Franco · CLT · Presencial</li>
          <li><span className="text-muted">Salário:</span> 1.650 a 1.800 (use vírgula ou ponto)</li>
          <li><span className="text-muted">Descrição:</span> Atender clientes por telefone e WhatsApp, organizar arquivos e emitir notas. Horário comercial, de segunda a sexta.</li>
        </ul>
      </ExampleBox>

      <VagaInteligente />

      <p className="text-xs text-muted">A vaga fica publicada por 5 dias depois de aprovada. Depois disso, sai do site automaticamente.</p>

      <form onSubmit={onSubmit} className="grid gap-4 sm:grid-cols-2">
        <div className="flex flex-col gap-1.5 sm:col-span-2"><label className={label} htmlFor="title">Título da vaga</label>
          <input id="title" name="title" required minLength={3} maxLength={120} className={field} /></div>
        <div className="flex flex-col gap-1.5"><label className={label} htmlFor="categoria">Categoria</label>
          <select id="categoria" name="categoria" required className={field}>
            <option value="">Escolha</option>
            {CATEGORY_OPTIONS.map((c) => <option key={c.slug} value={c.slug}>{c.name}</option>)}
          </select></div>
        <div className="flex flex-col gap-1.5"><label className={label} htmlFor="cidade">Cidade</label>
          <select id="cidade" name="cidade" required className={field}>
            <option value="">Escolha</option>
            {CITY_OPTIONS.map((c) => <option key={c.slug} value={c.slug}>{c.name}</option>)}
          </select></div>
        <div className="flex flex-col gap-1.5"><label className={label} htmlFor="bairro">Bairro (opcional)</label>
          <input id="bairro" name="bairro" maxLength={80} className={field} /></div>
        <div className="flex flex-col gap-1.5"><label className={label} htmlFor="contratacao">Contratação</label>
          <select id="contratacao" name="contratacao" required className={field} defaultValue="CLT">
            {CONTRACT_OPTIONS.map((c) => <option key={c.value} value={c.value}>{c.label}</option>)}
          </select></div>
        <div className="flex flex-col gap-1.5"><label className={label} htmlFor="modalidade">Modalidade</label>
          <select id="modalidade" name="modalidade" required className={field} defaultValue="PRESENCIAL">
            {WORK_MODEL_OPTIONS.map((c) => <option key={c.value} value={c.value}>{c.label}</option>)}
          </select></div>
        <div className="flex flex-col gap-1.5"><label className={label} htmlFor="salario_min">Salário mínimo (R$)</label>
          <input id="salario_min" name="salario_min" inputMode="decimal" className={field} /></div>
        <div className="flex flex-col gap-1.5"><label className={label} htmlFor="salario_max">Salário máximo (R$)</label>
          <input id="salario_max" name="salario_max" inputMode="decimal" className={field} /></div>
        <div className="flex flex-col gap-1.5"><label className={label} htmlFor="vagas">Número de vagas</label>
          <input id="vagas" name="vagas" type="number" min={1} max={999} defaultValue={1} required className={field} /></div>
        <div className="flex flex-col gap-1.5"><label className={label} htmlFor="prazo">Prazo para candidatura</label>
          <input id="prazo" name="prazo" type="date" min={hoje} className={field} /></div>
        <div className="flex flex-col gap-1.5"><label className={label} htmlFor="escolaridade">Escolaridade</label>
          <input id="escolaridade" name="escolaridade" maxLength={80} className={field} /></div>
        <div className="flex flex-col gap-1.5"><label className={label} htmlFor="experiencia">Experiência</label>
          <input id="experiencia" name="experiencia" maxLength={80} className={field} /></div>
        <div className="flex flex-col gap-1.5 sm:col-span-2"><label className={label} htmlFor="descricao">Descrição da vaga</label>
          <textarea id="descricao" name="descricao" required minLength={20} maxLength={8000} rows={5} className={area} /></div>
        <div className="flex flex-col gap-1.5 sm:col-span-2"><label className={label} htmlFor="responsabilidades">Responsabilidades</label>
          <textarea id="responsabilidades" name="responsabilidades" maxLength={4000} rows={3} className={area} /></div>
        <div className="flex flex-col gap-1.5 sm:col-span-2"><label className={label} htmlFor="requisitos">Requisitos</label>
          <textarea id="requisitos" name="requisitos" maxLength={4000} rows={3} className={area} /></div>
        <div className="flex flex-col gap-1.5 sm:col-span-2"><label className={label} htmlFor="beneficios">Benefícios</label>
          <textarea id="beneficios" name="beneficios" maxLength={2000} rows={2} className={area} /></div>
        <p className="text-xs text-muted sm:col-span-2">Não peça dinheiro, depósito ou dados bancários para contratar. Vagas com esse pedido são recusadas.</p>
        <button type="submit" disabled={sending} className="h-12 rounded-xl bg-brand-blue text-base font-bold text-white hover:bg-brand-blue-dark disabled:opacity-60 sm:col-span-2">
          {sending ? "Enviando…" : "Enviar para aprovação"}
        </button>
      </form>
    </div>
  );
}

export default function NovaVagaPage() {
  return (
    <Suspense fallback={<p className="text-sm text-muted">Carregando…</p>}>
      <NovaVagaContent />
    </Suspense>
  );
}
