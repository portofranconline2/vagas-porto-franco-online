import { cleanText, safeColor, safeUrl, toBool } from "@/lib/validate";

/** Seções da página inicial que o admin pode ligar, desligar e reordenar. */
export const SECTION_LABELS = {
  estatisticas: "Números do site",
  destaques: "Vagas em destaque",
  recentes: "Vagas recentes",
  marca: "Marca @portofranco.online",
  categorias: "Categorias",
  cidades: "Cidades da região",
  comofunciona: "Como funciona",
  video: "Vídeo de apresentação",
} as const;

export type SectionKey = keyof typeof SECTION_LABELS;
export interface SectionItem {
  key: SectionKey;
  enabled: boolean;
}

const SECTION_KEYS = Object.keys(SECTION_LABELS) as SectionKey[];

/** Conteúdo editável do site. Valores padrão = os mesmos da migration 005. */
export interface SiteContent {
  theme: {
    brand: string;
    brandDark: string;
    accent: string;
    accentDark: string;
    ink: string;
    surface: string;
  };
  hero: { eyebrow: string; title: string; subtitle: string; imageUrl: string };
  brand: { enabled: boolean; title: string; handle: string; url: string; text: string; logoUrl: string; avatarUrl: string };
  video: { url: string };
  highlight: { enabled: boolean; title: string; text: string; ctaLabel: string; ctaUrl: string };
  sections: SectionItem[];
}

export const SITE_CONTENT_KEYS = {
  theme: "site.theme",
  hero: "site.hero",
  brand: "site.brand",
  highlight: "site.highlight",
  sections: "site.sections",
  video: "site.video",
} as const;

export const DEFAULT_SITE_CONTENT: SiteContent = {
  theme: {
    brand: "#c1ff65",
    brandDark: "#a8e645",
    accent: "#c1ff65",
    accentDark: "#a8e645",
    ink: "#f3f3f2",
    surface: "#0b0d0c",
  },
  hero: {
    eyebrow: "Porto Franco e região",
    title: "Encontre seu próximo emprego",
    subtitle: "Vagas de emprego de Porto Franco e região.",
    imageUrl: "",
  },
  brand: {
    enabled: true,
    title: "Porto Franco Online",
    handle: "@portofranco.online",
    url: "https://www.instagram.com/portofranco.online/",
    text: "Conheça o Porto Franco Online: notícias, serviços e oportunidades da nossa região.",
    logoUrl: "/brand/logo-oficial.png",
    avatarUrl: "",
  },
  video: { url: "" },
  highlight: {
    enabled: true,
    title: "Divulgue sua vaga em destaque",
    text: "Vagas em destaque aparecem primeiro para milhares de moradores da região.",
    ctaLabel: "Falar com a equipe",
    ctaUrl: "https://www.instagram.com/portofranco.online/",
  },
  sections: SECTION_KEYS.map((key) => ({ key, enabled: true })),
};

type Row = { key: string; value: unknown };

function obj(value: unknown): Record<string, unknown> {
  return value && typeof value === "object" && !Array.isArray(value) ? (value as Record<string, unknown>) : {};
}

/** Monta o conteúdo a partir das linhas do banco, validando cada campo. Campos inválidos usam o padrão. */
export function mergeSiteContent(rows: Row[]): SiteContent {
  const byKey = new Map(rows.map((r) => [r.key, obj(r.value)]));
  const t = { ...DEFAULT_SITE_CONTENT.theme, ...pickTheme(byKey.get(SITE_CONTENT_KEYS.theme)) };
  const h = obj(byKey.get(SITE_CONTENT_KEYS.hero));
  const b = obj(byKey.get(SITE_CONTENT_KEYS.brand));
  const hl = obj(byKey.get(SITE_CONTENT_KEYS.highlight));
  const d = DEFAULT_SITE_CONTENT;

  return {
    sections: mergeSections(byKey.get(SITE_CONTENT_KEYS.sections)),
    theme: t,
    hero: {
      eyebrow: cleanText(h.eyebrow, 80, d.hero.eyebrow),
      title: cleanText(h.title, 120, d.hero.title),
      subtitle: cleanText(h.subtitle, 200, d.hero.subtitle),
      imageUrl: safeUrl(h.imageUrl, ""),
    },
    brand: {
      enabled: toBool(b.enabled, d.brand.enabled),
      title: cleanText(b.title, 80, d.brand.title),
      handle: cleanText(b.handle, 60, d.brand.handle),
      url: safeUrl(b.url, d.brand.url),
      text: cleanText(b.text, 240, d.brand.text),
      logoUrl: safeUrl(b.logoUrl, d.brand.logoUrl),
      avatarUrl: safeUrl(b.avatarUrl, ""),
    },
    video: { url: safeUrl(obj(byKey.get(SITE_CONTENT_KEYS.video)).url, "") },
    highlight: {
      enabled: toBool(hl.enabled, d.highlight.enabled),
      title: cleanText(hl.title, 100, d.highlight.title),
      text: cleanText(hl.text, 240, d.highlight.text),
      ctaLabel: cleanText(hl.ctaLabel, 40, d.highlight.ctaLabel),
      ctaUrl: safeUrl(hl.ctaUrl, d.highlight.ctaUrl),
    },
  };
}

/** Ordem e visibilidade das seções. Chaves desconhecidas são ignoradas; as que faltam entram no fim. */
function mergeSections(raw: Record<string, unknown> | undefined): SectionItem[] {
  const items = Array.isArray(raw?.items) ? (raw?.items as unknown[]) : [];
  const result: SectionItem[] = [];
  for (const item of items) {
    const o = obj(item);
    const key = o.key as SectionKey;
    if (!SECTION_KEYS.includes(key) || result.some((r) => r.key === key)) continue;
    result.push({ key, enabled: toBool(o.enabled, true) });
  }
  for (const key of SECTION_KEYS) {
    if (!result.some((r) => r.key === key)) result.push({ key, enabled: true });
  }
  return result;
}

function pickTheme(raw: Record<string, unknown> | undefined): Partial<SiteContent["theme"]> {
  if (!raw) return {};
  const d = DEFAULT_SITE_CONTENT.theme;
  return {
    brand: safeColor(raw.brand, d.brand),
    brandDark: safeColor(raw.brandDark, d.brandDark),
    accent: safeColor(raw.accent, d.accent),
    accentDark: safeColor(raw.accentDark, d.accentDark),
    ink: safeColor(raw.ink, d.ink),
    surface: safeColor(raw.surface, d.surface),
  };
}

/** Converte o FormData do painel em valores prontos para salvar (já validados). */
export function contentFromForm(form: FormData, current: SiteContent): Record<string, unknown> {
  const str = (name: string) => (typeof form.get(name) === "string" ? (form.get(name) as string) : undefined);
  const c = current;
  return {
    [SITE_CONTENT_KEYS.theme]: {
      brand: safeColor(str("theme_brand"), c.theme.brand),
      brandDark: safeColor(str("theme_brandDark"), c.theme.brandDark),
      accent: safeColor(str("theme_accent"), c.theme.accent),
      accentDark: safeColor(str("theme_accentDark"), c.theme.accentDark),
      ink: safeColor(str("theme_ink"), c.theme.ink),
      surface: safeColor(str("theme_surface"), c.theme.surface),
    },
    [SITE_CONTENT_KEYS.hero]: {
      eyebrow: cleanText(str("hero_eyebrow"), 80, c.hero.eyebrow),
      title: cleanText(str("hero_title"), 120, c.hero.title),
      subtitle: cleanText(str("hero_subtitle"), 200, c.hero.subtitle),
      imageUrl: safeUrl(str("hero_imageUrl"), c.hero.imageUrl),
    },
    [SITE_CONTENT_KEYS.brand]: {
      enabled: toBool(str("brand_enabled"), false),
      title: cleanText(str("brand_title"), 80, c.brand.title),
      handle: cleanText(str("brand_handle"), 60, c.brand.handle),
      url: safeUrl(str("brand_url"), c.brand.url),
      text: cleanText(str("brand_text"), 240, c.brand.text),
      logoUrl: safeUrl(str("brand_logoUrl"), c.brand.logoUrl),
      avatarUrl: safeUrl(str("brand_avatarUrl"), c.brand.avatarUrl),
    },
    [SITE_CONTENT_KEYS.video]: { url: safeUrl(str("video_url"), c.video.url) },
    [SITE_CONTENT_KEYS.sections]: { items: sectionsFromForm(form, c.sections) },
    [SITE_CONTENT_KEYS.highlight]: {
      enabled: toBool(str("highlight_enabled"), false),
      title: cleanText(str("highlight_title"), 100, c.highlight.title),
      text: cleanText(str("highlight_text"), 240, c.highlight.text),
      ctaLabel: cleanText(str("highlight_ctaLabel"), 40, c.highlight.ctaLabel),
      ctaUrl: safeUrl(str("highlight_ctaUrl"), c.highlight.ctaUrl),
    },
  };
}

/** Lê a ordem enviada pelo painel (campo sections_order) e a marcação "Mostrar" de cada seção. */
function sectionsFromForm(form: FormData, current: SectionItem[]): SectionItem[] {
  const raw = typeof form.get("sections_order") === "string" ? (form.get("sections_order") as string) : "";
  const ordered = raw.split(",").map((k) => k.trim()) as SectionKey[];
  const keys = [...new Set([...ordered.filter((k) => SECTION_KEYS.includes(k)), ...current.map((c) => c.key)])];
  return keys.map((key) => ({ key, enabled: form.get(`section_on_${key}`) === "on" }));
}
