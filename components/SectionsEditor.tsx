"use client";

import { useState } from "react";
import { SECTION_LABELS, type SectionItem } from "@/lib/site-content";

interface SectionsEditorProps {
  items: SectionItem[];
}

/** Liga/desliga e reordena as seções da página inicial. Envia a ordem no campo sections_order. */
export function SectionsEditor({ items }: SectionsEditorProps) {
  const [lista, setLista] = useState<SectionItem[]>(items);

  function mover(index: number, direcao: -1 | 1) {
    const alvo = index + direcao;
    if (alvo < 0 || alvo >= lista.length) return;
    const next = [...lista];
    [next[index], next[alvo]] = [next[alvo], next[index]];
    setLista(next);
  }

  function alternar(index: number) {
    setLista(lista.map((item, i) => (i === index ? { ...item, enabled: !item.enabled } : item)));
  }

  return (
    <fieldset className="grid gap-3 rounded-2xl bg-white p-5 shadow-sm ring-1 ring-slate-200">
      <legend className="px-1 text-lg font-bold text-ink">Seções da página inicial</legend>
      <p className="text-sm text-muted">Use as setas para mudar a ordem. Desmarque “Mostrar” para esconder uma seção.</p>
      <input type="hidden" name="sections_order" value={lista.map((i) => i.key).join(",")} />
      <ol className="flex flex-col gap-2">
        {lista.map((item, index) => (
          <li key={item.key} className="flex flex-wrap items-center justify-between gap-3 rounded-xl bg-surface p-3">
            <label className="flex items-center gap-3 text-sm font-semibold text-ink">
              <input
                type="checkbox"
                name={`section_on_${item.key}`}
                checked={item.enabled}
                onChange={() => alternar(index)}
                className="h-5 w-5 accent-brand-blue"
              />
              {index + 1}. {SECTION_LABELS[item.key]}
            </label>
            <div className="flex gap-2">
              <button type="button" onClick={() => mover(index, -1)} disabled={index === 0} aria-label={`Subir ${SECTION_LABELS[item.key]}`}
                className="h-9 w-9 rounded-lg border border-slate-200 bg-white text-ink hover:border-brand-blue disabled:opacity-40">↑</button>
              <button type="button" onClick={() => mover(index, 1)} disabled={index === lista.length - 1} aria-label={`Descer ${SECTION_LABELS[item.key]}`}
                className="h-9 w-9 rounded-lg border border-slate-200 bg-white text-ink hover:border-brand-blue disabled:opacity-40">↓</button>
            </div>
          </li>
        ))}
      </ol>
    </fieldset>
  );
}
