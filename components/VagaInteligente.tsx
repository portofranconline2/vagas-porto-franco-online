"use client";

import { useState } from "react";
import { extrairVaga, type VagaExtraida } from "@/lib/job-import";

const TESSERACT_URL = "https://cdnjs.cloudflare.com/ajax/libs/tesseract.js/5.1.1/tesseract.min.js";

type TesseractGlobal = {
  recognize: (imagem: File, idioma: string) => Promise<{ data: { text: string } }>;
};

/** Carrega o leitor de texto das imagens só quando for usado. */
function carregarOcr(): Promise<TesseractGlobal> {
  const janela = window as unknown as { Tesseract?: TesseractGlobal };
  if (janela.Tesseract) return Promise.resolve(janela.Tesseract);
  return new Promise((resolve, reject) => {
    const script = document.createElement("script");
    script.src = TESSERACT_URL;
    script.async = true;
    script.onload = () => (janela.Tesseract ? resolve(janela.Tesseract) : reject(new Error("leitor indisponível")));
    script.onerror = () => reject(new Error("não foi possível carregar o leitor de imagens"));
    document.head.appendChild(script);
  });
}

/** Preenche os campos do formulário de vaga com o que foi encontrado. Não toca em campos vazios no resultado. */
function preencherFormulario(v: VagaExtraida) {
  Object.entries(v).forEach(([campo, valor]) => {
    if (!valor) return;
    const elemento = document.getElementById(campo) as HTMLInputElement | HTMLSelectElement | HTMLTextAreaElement | null;
    if (elemento) elemento.value = valor;
  });
}

export function VagaInteligente() {
  const [texto, setTexto] = useState("");
  const [foto, setFoto] = useState<File | null>(null);
  const [andamento, setAndamento] = useState(false);
  const [mensagem, setMensagem] = useState<string | null>(null);

  async function preencher() {
    setMensagem(null);
    setAndamento(true);
    try {
      let conteudo = texto;
      if (foto) {
        setMensagem("Lendo a imagem… pode levar alguns segundos.");
        const ocr = await carregarOcr();
        const resultado = await ocr.recognize(foto, "por");
        conteudo = [texto, resultado.data.text].filter(Boolean).join("\n");
      }
      if (!conteudo.trim()) {
        setMensagem("Envie uma foto ou cole o texto do anúncio.");
        return;
      }
      const v = extrairVaga(conteudo);
      preencherFormulario(v);
      setMensagem("Campos preenchidos. Revise tudo antes de publicar.");
    } catch (erro) {
      setMensagem(erro instanceof Error ? erro.message : "Não foi possível ler o anúncio.");
    } finally {
      setAndamento(false);
    }
  }

  return (
    <section aria-labelledby="inteligente-titulo" className="flex flex-col gap-4 rounded-2xl bg-white p-5 ring-1 ring-slate-200">
      <div>
        <h2 id="inteligente-titulo" className="text-base font-extrabold text-ink">Preenchimento inteligente</h2>
        <p className="text-sm text-muted">Já tem o anúncio pronto? Envie a foto ou cole o texto e os campos são preenchidos para você revisar.</p>
      </div>
      <div className="flex flex-col gap-1.5">
        <label htmlFor="foto_vaga" className="text-xs font-semibold uppercase tracking-wide text-muted">Foto do anúncio (opcional)</label>
        <input id="foto_vaga" type="file" accept="image/*" onChange={(e) => setFoto(e.target.files?.[0] ?? null)} className="text-sm" />
      </div>
      <div className="flex flex-col gap-1.5">
        <label htmlFor="texto_vaga" className="text-xs font-semibold uppercase tracking-wide text-muted">Ou cole o texto do anúncio</label>
        <textarea id="texto_vaga" value={texto} onChange={(e) => setTexto(e.target.value)} rows={4} maxLength={8000} className="rounded-xl border border-slate-200 bg-white p-3 text-sm text-ink focus:border-brand-blue" />
      </div>
      <button type="button" onClick={preencher} disabled={andamento} className="h-11 rounded-xl bg-brand-blue text-sm font-bold text-white hover:bg-brand-blue-dark disabled:opacity-60">
        {andamento ? "Lendo…" : "Preencher campos automaticamente"}
      </button>
      {mensagem && <p role="status" className="text-sm text-ink">{mensagem}</p>}
    </section>
  );
}
