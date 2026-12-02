import { getCurrentUser } from "@/lib/session";
import { getBrowserSupabase } from "@/lib/supabase/browser";
import { cleanText } from "@/lib/validate";

/** Aceita só caminhos internos (ex.: /candidato/). Bloqueia URLs externas e "//". */
function safeNext(value: FormDataEntryValue | null): string | null {
  if (typeof value !== "string") return null;
  if (!value.startsWith("/") || value.startsWith("//") || value.includes("\\")) return null;
  return value.slice(0, 300);
}

/** Entra com e-mail e senha. Devolve o caminho da próxima tela. */
export async function signInAction(formData: FormData): Promise<string> {
  const email = cleanText(formData.get("email"), 120);
  const password = typeof formData.get("password") === "string" ? (formData.get("password") as string) : "";
  const next = safeNext(formData.get("next"));
  if (!email || !password) return "/entrar/?motivo=dados";

  const supabase = getBrowserSupabase();
  if (!supabase) return "/entrar/?motivo=configuracao";

  const { error } = await supabase.auth.signInWithPassword({ email, password });
  if (error) return "/entrar/?motivo=credenciais";

  // Cria o perfil de candidato na primeira entrada (função do banco).
  await supabase.rpc("ensure_my_profile", { p_full_name: "" });

  if (next) return next;
  const user = await getCurrentUser();
  return user?.role === "admin" ? "/admin/" : "/candidato/";
}

export async function signOutAction(): Promise<string> {
  const supabase = getBrowserSupabase();
  if (supabase) await supabase.auth.signOut();
  return "/";
}
