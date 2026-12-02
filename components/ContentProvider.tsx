"use client";

import { createContext, useCallback, useContext, useEffect, useState, type ReactNode } from "react";
import { DEFAULT_SITE_CONTENT, type SiteContent } from "@/lib/site-content";
import { themeVars } from "@/lib/theme-vars";
import { getSiteContent } from "@/services/content";
import { registrarVisita } from "@/lib/visits";

interface SiteContentValue {
  content: SiteContent;
  reload: () => Promise<void>;
}

const SiteContentContext = createContext<SiteContentValue>({
  content: DEFAULT_SITE_CONTENT,
  reload: async () => {},
});

/** Aplica as cores do tema como variáveis CSS na página. */
function applyTheme(content: SiteContent) {
  const vars = themeVars(content.theme) as Record<string, string>;
  for (const [name, value] of Object.entries(vars)) {
    document.documentElement.style.setProperty(name, value);
  }
}

/** Carrega o conteúdo editado pelo admin direto do banco, sem precisar publicar o site de novo. */
export function ContentProvider({ children }: { children: ReactNode }) {
  const [content, setContent] = useState<SiteContent>(DEFAULT_SITE_CONTENT);

  const reload = useCallback(async () => {
    const next = await getSiteContent();
    setContent(next);
    applyTheme(next);
  }, []);

  useEffect(() => {
    registrarVisita();
  }, []);

  useEffect(() => {
    let alive = true;
    getSiteContent().then((next) => {
      if (!alive) return;
      setContent(next);
      applyTheme(next);
    });
    return () => {
      alive = false;
    };
  }, []);

  return <SiteContentContext.Provider value={{ content, reload }}>{children}</SiteContentContext.Provider>;
}

export function useSiteContent(): SiteContentValue {
  return useContext(SiteContentContext);
}
