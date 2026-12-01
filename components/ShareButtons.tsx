"use client";

import { useState } from "react";

interface ShareButtonsProps {
  url: string;
  title: string;
}

/** Compartilhamento: WhatsApp, Facebook e copiar link. Sem rastreadores de terceiros. */
export function ShareButtons({ url, title }: ShareButtonsProps) {
  const [copied, setCopied] = useState(false);
  const encodedUrl = encodeURIComponent(url);
  const encodedText = encodeURIComponent(`${title} — ${url}`);

  async function copy() {
    try {
      await navigator.clipboard.writeText(url);
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    } catch {
      setCopied(false);
    }
  }

  const btn = "inline-flex h-11 items-center justify-center rounded-xl border border-slate-200 bg-white px-4 text-sm font-semibold text-ink hover:border-brand-blue";

  return (
    <div className="flex flex-wrap gap-2" aria-label="Compartilhar vaga">
      <a href={`https://wa.me/?text=${encodedText}`} target="_blank" rel="noopener noreferrer" className={btn}>WhatsApp</a>
      <a href={`https://www.facebook.com/sharer/sharer.php?u=${encodedUrl}`} target="_blank" rel="noopener noreferrer" className={btn}>Facebook</a>
      <button type="button" onClick={copy} className={btn} aria-live="polite">
        {copied ? "Link copiado!" : "Copiar link"}
      </button>
    </div>
  );
}
