import { describe, expect, it } from "vitest";
import { DEFAULT_SITE_CONTENT, contentFromForm, mergeSiteContent, SITE_CONTENT_KEYS } from "@/lib/site-content";

describe("mergeSiteContent", () => {
  it("usa os padrões quando não há linhas no banco", () => {
    expect(mergeSiteContent([])).toEqual(DEFAULT_SITE_CONTENT);
  });

  it("aplica valores do banco e ignora cores inválidas", () => {
    const merged = mergeSiteContent([
      { key: SITE_CONTENT_KEYS.theme, value: { brand: "#112233", ink: "azul" } },
      { key: SITE_CONTENT_KEYS.hero, value: { title: "Novo título" } },
    ]);
    expect(merged.theme.brand).toBe("#112233");
    expect(merged.theme.ink).toBe(DEFAULT_SITE_CONTENT.theme.ink);
    expect(merged.hero.title).toBe("Novo título");
    expect(merged.hero.subtitle).toBe(DEFAULT_SITE_CONTENT.hero.subtitle);
  });

  it("bloqueia link perigoso vindo do banco", () => {
    const merged = mergeSiteContent([
      { key: SITE_CONTENT_KEYS.highlight, value: { ctaUrl: "javascript:alert(1)" } },
    ]);
    expect(merged.highlight.ctaUrl).toBe(DEFAULT_SITE_CONTENT.highlight.ctaUrl);
  });
});

describe("contentFromForm", () => {
  it("valida tudo que chega do painel", () => {
    const form = new FormData();
    form.set("theme_brand", "#AABBCC");
    form.set("theme_ink", "<script>");
    form.set("hero_title", "  Vagas   da região  ");
    form.set("hero_imageUrl", "javascript:alert(1)");
    form.set("brand_enabled", "on");
    form.set("highlight_ctaUrl", "https://exemplo.com/vaga");

    const out = contentFromForm(form, DEFAULT_SITE_CONTENT) as Record<string, Record<string, unknown>>;
    expect(out[SITE_CONTENT_KEYS.theme].brand).toBe("#aabbcc");
    expect(out[SITE_CONTENT_KEYS.theme].ink).toBe(DEFAULT_SITE_CONTENT.theme.ink);
    expect(out[SITE_CONTENT_KEYS.hero].title).toBe("Vagas da região");
    expect(out[SITE_CONTENT_KEYS.hero].imageUrl).toBe("");
    expect(out[SITE_CONTENT_KEYS.brand].enabled).toBe(true);
    expect(out[SITE_CONTENT_KEYS.highlight].enabled).toBe(false);
    expect(out[SITE_CONTENT_KEYS.highlight].ctaUrl).toBe("https://exemplo.com/vaga");
  });
});
