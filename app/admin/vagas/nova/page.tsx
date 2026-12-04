"use client";

import { useEffect, useState, type FormEvent } from "react";
import { adminCreateJobAction } from "@/app/admin/actions";
import { VagaInteligente } from "@/components/VagaInteligente";
import { CATEGORY_OPTIONS, CITY_OPTIONS } from "@/lib/reference";
import { CONTRACT_OPTIONS, WORK_MODEL_OPTIONS } from "@/lib/search";
import { getBrowserSupabase } from "@/lib/supabase/browser";

const field = "h-11 w-full rounded-xl border border-slate-200 bg-white px-3 text-sm text-ink focus:border-brand-blue";
const area = "rounded-xl border border-slate-200 bg-white p-3 text-sm text-ink focus:border-brand-blue";
const label = "text-xs font-semibold uppercase tracking-wide text-muted";

/** Admin publica vaga para qualquer empresa. Entra aprovada e fica no ar por 5 dias. */
export default function AdminNovaVagaPage() {
  const [empresas, setEmpresas] = useState<{ id: string; trade_name: string }[]>([]);
  const [enviando, setEnviando] = useState(false);
  const [mensagem, setMensagem] = useState<{ tipo: "ok" | "erro"; texto: string } | null>(null);
  const hoje = new Date().toISOString().slice(0, 10);

  useEffect(() => {
    document.title = "Nova vaga | Admin";
    const supabase = getBrowserSupabase();
    if (!supabase) return;
    let vivo = true;
    supabase.from("companies").select("id, trade_name").order("trade_name").then(({ data }) => {
      if (vivo) setEmpresas((data ?? []) as { id: string; trade_name: string }[]);
    });
    return () => {
      vivo = false;
    };
  }, []);

  async function publicar(e: FormEvent<HTMLFormElement>) {
    e.preventDefault();
    setEnviando(true);
    setMensagem(null);
    const resultado = await adminCreateJobAction(new FormData(e.currentTarget));
    setEnviando(false);
    if (resultado.ok) {
      setMensagem({ tipo: "ok", texto: "Vaga publicada. Ela fica no ar por 5 dias." });
      e.currentTarget.reset();
    } else {
      setMensagem({ tipo: "erro", texto: resultado.error });
    }
  }

  return (
    <div className="flex flex-col gap-6">
      <div>
        <p className="text-xs font-semibold uppercase tracking-widest text-brand-blue-dark">Admin</p>
        <h1 className="mt-1 text-2xl font-extrabold text-ink">Nova vaga</h1>
        <p className="text-sm text-muted">A vaga entra no site na hora, aprovada, e sai sozinha depois de 5 dias.</p>
      </div>

      <VagaInteligente />

      {mensagem && (
        <p role="status" className={`rounded-lg px-4 py-3 text-sm font-medium ${mensagem.tipo === "ok" ? "bg-emerald-50 text-emerald-900" : "bg-red-50 text-red-900"}`}>
          {mensagem.texto}
        </p>
      )}

      <form onSubmit={publicar} className="grid gap-4 rounded-2xl bg-white p-5 ring-1 ring-slate-200 sm:grid-cols-2">
        <div className="flex flex-col gap-1.5 sm:col-span-2"><label className={label} htmlFor="company_id">Empresa</label>
          <select id="company_id" name="company_id" required className={field} defaultValue="">
            <option value="">Escolha a empresa</option>
            {empresas.map((e) => <option key={e.id} value={e.id}>{e.trade_name}</option>)}
          </select></div>
        <div className="flex flex-col gap-1.5 sm:col-span-2"><label className={label} htmlFor="title">Título da vaga</label>
          <input id="title" name="title" required minLength={3} maxLength={120} className={field} /></div>
        <div className="flex flex-col gap-1.5"><label className={label} htmlFor="categoria">Categoria</label>
          <select id="categoria" name="categoria" required className={field} defaultValue="">
            <option value="">Escolha</option>
            {CATEGORY_OPTIONS.map((c) => <option key={c.slug} value={c.slug}>{c.name}</option>)}
          </select></div>
        <div className="flex flex-col gap-1.5"><label className={label} htmlFor="cidade">Cidade</label>
          <select id="cidade" name="cidade" required className={field} defaultValue="">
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
        <div className="flex flex-col gap-1.5"><label className={label} htmlFor="vagas">Quantidade de vagas</label>
          <input id="vagas" name="vagas" type="number" min={1} max={999} defaultValue={1} required className={field} /></div>
        <div className="flex flex-col gap-1.5"><label className={label} htmlFor="prazo">Prazo de inscrição (opcional)</label>
          <input id="prazo" name="prazo" type="date" min={hoje} className={field} /></div>
        <div className="flex flex-col gap-1.5"><label className={label} htmlFor="escolaridade">Escolaridade (opcional)</label>
          <input id="escolaridade" name="escolaridade" maxLength={80} className={field} /></div>
        <div className="flex flex-col gap-1.5"><label className={label} htmlFor="experiencia">Experiência (opcional)</label>
          <input id="experiencia" name="experiencia" maxLength={80} className={field} /></div>
        <div className="flex flex-col gap-1.5 sm:col-span-2"><label className={label} htmlFor="descricao">Descrição da vaga</label>
          <textarea id="descricao" name="descricao" required minLength={20} maxLength={8000} rows={5} className={area} /></div>
        <div className="flex flex-col gap-1.5 sm:col-span-2"><label className={label} htmlFor="responsabilidades">Responsabilidades (opcional)</label>
          <textarea id="responsabilidades" name="responsabilidades" maxLength={4000} rows={3} className={area} /></div>
        <div className="flex flex-col gap-1.5 sm:col-span-2"><label className={label} htmlFor="requisitos">Requisitos (opcional)</label>
          <textarea id="requisitos" name="requisitos" maxLength={4000} rows={3} className={area} /></div>
        <div className="flex flex-col gap-1.5 sm:col-span-2"><label className={label} htmlFor="beneficios">Benefícios (opcional)</label>
          <textarea id="beneficios" name="beneficios" maxLength={2000} rows={2} className={area} /></div>
        <button type="submit" disabled={enviando} className="h-12 rounded-xl bg-brand-blue text-base font-bold text-white hover:bg-brand-blue-dark disabled:opacity-60 sm:col-span-2">
          {enviando ? "Publicando…" : "Publicar vaga"}
        </button>
      </form>
    </div>
  );
}
