"use client";

import Image from "next/image";
import { useState, type FormEvent } from "react";
import { saveSiteContentAction } from "@/app/admin/actions";
import { useSiteContent } from "@/components/ContentProvider";
import { SectionsEditor } from "@/components/SectionsEditor";
import { DEFAULT_SITE_CONTENT } from "@/lib/site-content";
import { assetUrl } from "@/lib/base-path";

const field = "h-11 w-full rounded-xl border border-slate-200 bg-white px-3 text-sm text-ink focus:border-brand-blue";
const label = "text-xs font-semibold uppercase tracking-wide text-muted";

const COLORS: { key: keyof typeof DEFAULT_SITE_CONTENT.theme; label: string }[] = [
  { key: "brand", label: "Cor principal (azul)" },
  { key: "brandDark", label: "Azul escuro" },
  { key: "accent", label: "Cor de destaque (verde)" },
  { key: "accentDark", label: "Verde escuro (hover)" },
  { key: "ink", label: "Texto escuro" },
  { key: "surface", label: "Fundo claro" },
];

export default function ConteudoPage() {
  const { content: c, reload } = useSiteContent();
  const [aviso, setAviso] = useState<{ tipo: "ok" | "erro"; texto: string } | null>(null);
  const [sending, setSending] = useState(false);

  async function onSubmit(e: FormEvent<HTMLFormElement>) {
    e.preventDefault();
    setSending(true);
    const r = await saveSiteContentAction(new FormData(e.currentTarget));
    setSending(false);
    if (r.ok) {
      setAviso({ tipo: "ok", texto: "Conteúdo salvo." });
      await reload();
    } else {
      setAviso({ tipo: "erro", texto: r.error });
    }
  }

  return (
    <div className="flex flex-col gap-6">
      <div>
        <h1 className="text-2xl font-extrabold text-ink">Conteúdo, cores e fotos</h1>
        <p className="mt-1 text-sm text-muted">As mudanças aparecem no site logo depois de salvar.</p>
      </div>

      {aviso && (
        <p role={aviso.tipo === "ok" ? "status" : "alert"} className={`rounded-lg px-4 py-3 text-sm font-medium ${aviso.tipo === "ok" ? "bg-emerald-50 text-emerald-900" : "bg-red-50 text-red-900"}`}>
          {aviso.texto}
        </p>
      )}

      <form key={JSON.stringify(c)} onSubmit={onSubmit} className="flex flex-col gap-6">
        <fieldset className="grid gap-4 rounded-2xl bg-white p-5 shadow-sm ring-1 ring-slate-200">
          <legend className="px-1 text-lg font-bold text-ink">Tela inicial (topo)</legend>
          <div className="flex flex-col gap-1.5"><label className={label} htmlFor="hero_eyebrow">Texto pequeno</label>
            <input id="hero_eyebrow" name="hero_eyebrow" defaultValue={c.hero.eyebrow} maxLength={80} className={field} /></div>
          <div className="flex flex-col gap-1.5"><label className={label} htmlFor="hero_title">Título</label>
            <input id="hero_title" name="hero_title" defaultValue={c.hero.title} maxLength={120} className={field} /></div>
          <div className="flex flex-col gap-1.5"><label className={label} htmlFor="hero_subtitle">Subtítulo</label>
            <input id="hero_subtitle" name="hero_subtitle" defaultValue={c.hero.subtitle} maxLength={200} className={field} /></div>

          <div className="flex flex-col gap-2">
            <label className={label} htmlFor="hero_image">Foto de fundo (PNG, JPG ou WEBP, até 5 MB)</label>
            {c.hero.imageUrl && (
              <Image src={c.hero.imageUrl} alt="Foto atual de fundo" width={320} height={120} unoptimized className="h-24 w-auto rounded-lg object-cover" />
            )}
            <input id="hero_image" name="hero_image" type="file" accept="image/png,image/jpeg,image/webp" className="text-sm" />
          </div>
        </fieldset>

        <fieldset className="grid gap-4 rounded-2xl bg-white p-5 shadow-sm ring-1 ring-slate-200">
          <legend className="px-1 text-lg font-bold text-ink">Marca em destaque</legend>
          <label className="flex items-center gap-3 text-sm font-semibold text-ink">
            <input type="checkbox" name="brand_enabled" defaultChecked={c.brand.enabled} className="h-5 w-5 accent-brand-blue" />
            Mostrar a marca na tela inicial
          </label>
          <div className="flex flex-col gap-1.5"><label className={label} htmlFor="brand_title">Nome</label>
            <input id="brand_title" name="brand_title" defaultValue={c.brand.title} maxLength={80} className={field} /></div>
          <div className="flex flex-col gap-1.5"><label className={label} htmlFor="brand_handle">@ da marca</label>
            <input id="brand_handle" name="brand_handle" defaultValue={c.brand.handle} maxLength={60} className={field} /></div>
          <div className="flex flex-col gap-1.5"><label className={label} htmlFor="brand_url">Link (Instagram ou site)</label>
            <input id="brand_url" name="brand_url" defaultValue={c.brand.url} maxLength={500} className={field} /></div>
          <div className="flex flex-col gap-1.5"><label className={label} htmlFor="brand_text">Texto de apresentação</label>
            <textarea id="brand_text" name="brand_text" defaultValue={c.brand.text} maxLength={240} rows={3} className="rounded-xl border border-slate-200 bg-white p-3 text-sm text-ink focus:border-brand-blue" /></div>
          <div className="flex flex-col gap-2">
            <label className={label} htmlFor="brand_logo">Trocar a logo (PNG, JPG ou WEBP, até 5 MB)</label>
            <Image src={assetUrl(c.brand.logoUrl || DEFAULT_SITE_CONTENT.brand.logoUrl)} alt="Logo atual" width={80} height={80} unoptimized className="h-16 w-16 rounded-xl bg-surface object-contain" />
            <input id="brand_logo" name="brand_logo" type="file" accept="image/png,image/jpeg,image/webp" className="text-sm" />
          </div>
          <div className="flex flex-col gap-2">
            <label className={label} htmlFor="brand_avatar">Imagem de perfil da marca (foto redonda, PNG, JPG ou WEBP, até 5 MB)</label>
            {c.brand.avatarUrl ? (
              <Image src={c.brand.avatarUrl} alt="Imagem de perfil atual" width={80} height={80} unoptimized className="h-16 w-16 rounded-full bg-surface object-cover" />
            ) : (
              <p className="text-xs text-muted">Nenhuma foto enviada. O site mostra a logo.</p>
            )}
            <input id="brand_avatar" name="brand_avatar" type="file" accept="image/png,image/jpeg,image/webp" className="text-sm" />
          </div>
        </fieldset>

        <fieldset className="flex flex-col gap-4 rounded-2xl bg-white p-5 ring-1 ring-slate-200">
          <legend className="text-sm font-extrabold uppercase tracking-wide text-brand-blue-dark">Vídeo de apresentação</legend>
          <p className="text-sm text-muted">Envie um vídeo MP4 de até 50 MB. Ele aparece na seção &quot;Veja como funciona&quot; da página inicial, com botão para baixar.</p>
          {c.video.url ? (
            <video src={c.video.url} controls preload="metadata" className="aspect-[9/16] w-40 rounded-xl bg-ink" />
          ) : (
            <p className="text-xs text-muted">Nenhum vídeo enviado ainda. O site usa o vídeo padrão do projeto.</p>
          )}
          <div className="flex flex-col gap-2">
            <label className={label} htmlFor="video_file">Trocar o vídeo (MP4)</label>
            <input id="video_file" name="video_file" type="file" accept="video/mp4" className="text-sm" />
          </div>
        </fieldset>

        <fieldset className="grid gap-4 rounded-2xl bg-white p-5 shadow-sm ring-1 ring-slate-200">
          <legend className="px-1 text-lg font-bold text-ink">Bloco de divulgação</legend>
          <label className="flex items-center gap-3 text-sm font-semibold text-ink">
            <input type="checkbox" name="highlight_enabled" defaultChecked={c.highlight.enabled} className="h-5 w-5 accent-brand-blue" />
            Mostrar o bloco de divulgação
          </label>
          <div className="flex flex-col gap-1.5"><label className={label} htmlFor="highlight_title">Título</label>
            <input id="highlight_title" name="highlight_title" defaultValue={c.highlight.title} maxLength={100} className={field} /></div>
          <div className="flex flex-col gap-1.5"><label className={label} htmlFor="highlight_text">Texto</label>
            <textarea id="highlight_text" name="highlight_text" defaultValue={c.highlight.text} maxLength={240} rows={3} className="rounded-xl border border-slate-200 bg-white p-3 text-sm text-ink focus:border-brand-blue" /></div>
          <div className="flex flex-col gap-1.5"><label className={label} htmlFor="highlight_ctaLabel">Texto do botão</label>
            <input id="highlight_ctaLabel" name="highlight_ctaLabel" defaultValue={c.highlight.ctaLabel} maxLength={40} className={field} /></div>
          <div className="flex flex-col gap-1.5"><label className={label} htmlFor="highlight_ctaUrl">Link do botão</label>
            <input id="highlight_ctaUrl" name="highlight_ctaUrl" defaultValue={c.highlight.ctaUrl} maxLength={500} className={field} /></div>
        </fieldset>

        <SectionsEditor key={JSON.stringify(c.sections)} items={c.sections} />

        <fieldset className="grid gap-4 rounded-2xl bg-white p-5 shadow-sm ring-1 ring-slate-200 sm:grid-cols-2">
          <legend className="px-1 text-lg font-bold text-ink">Cores do tema</legend>
          {COLORS.map((co) => (
            <div key={co.key} className="flex items-center justify-between gap-3">
              <label className={label} htmlFor={`theme_${co.key}`}>{co.label}</label>
              <input id={`theme_${co.key}`} name={`theme_${co.key}`} type="color" defaultValue={c.theme[co.key]} className="h-10 w-16 cursor-pointer rounded-lg border border-slate-200 bg-white" />
            </div>
          ))}
        </fieldset>

        <button type="submit" disabled={sending} className="h-12 rounded-xl bg-brand-blue text-base font-bold text-white transition hover:bg-brand-blue-dark disabled:opacity-60">
          {sending ? "Salvando…" : "Salvar alterações"}
        </button>
      </form>
    </div>
  );
}
