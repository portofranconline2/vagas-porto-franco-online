import { createClient } from "@supabase/supabase-js";
import { getSupabaseConfig } from "@/lib/env";
import { DEFAULT_SITE_CONTENT, mergeSiteContent, type SiteContent } from "@/lib/site-content";

/** Lê o conteúdo público do site (chaves site.*). Sem banco configurado, usa os padrões. */
export async function getSiteContent(): Promise<SiteContent> {
  const config = getSupabaseConfig();
  if (!config) return DEFAULT_SITE_CONTENT;

  const client = createClient(config.url, config.anonKey, {
    auth: { persistSession: false, autoRefreshToken: false },
  });
  const { data, error } = await client.from("settings").select("key, value").like("key", "site.%");
  if (error) {
    console.error("[conteudo] falha ao ler:", error.message);
    return DEFAULT_SITE_CONTENT;
  }
  return mergeSiteContent((data ?? []) as { key: string; value: unknown }[]);
}
