import type { CSSProperties } from "react";
import type { SiteContent } from "@/lib/site-content";

/** Converte o tema salvo pelo admin em variáveis CSS (já validadas por mergeSiteContent). */
export function themeVars(theme: SiteContent["theme"]): CSSProperties {
  return {
    "--brand-blue": theme.brand,
    "--brand-blue-dark": theme.brandDark,
    "--brand-green": theme.accent,
    "--brand-green-dark": theme.accentDark,
    "--ink": theme.ink,
    "--surface": theme.surface,
  } as CSSProperties;
}
