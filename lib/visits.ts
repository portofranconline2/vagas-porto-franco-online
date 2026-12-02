import { getBrowserSupabase } from "@/lib/supabase/browser";

const CHAVE = "vpf_visita_registrada";

/** Conta uma visita por sessão do navegador. Não guarda IP nem dados de quem visita. */
export async function registrarVisita(): Promise<void> {
  try {
    if (sessionStorage.getItem(CHAVE)) return;
    sessionStorage.setItem(CHAVE, "1");
  } catch {
    // Navegador sem sessionStorage: conta a visita mesmo assim.
  }
  await getBrowserSupabase()?.rpc("record_visit");
}

/** Total de visitas (só o admin consegue ler esse número, pela regra da migration 008). */
export async function totalVisitas(): Promise<number> {
  const supabase = getBrowserSupabase();
  if (!supabase) return 0;
  const { data } = await supabase.from("site_stats").select("value").eq("key", "visitors").maybeSingle();
  return Number(data?.value ?? 0);
}
