import { getCurrentUser } from "@/lib/session";
import { motivoDoErroDeLogin, mensagemDeReenvio } from "@/lib/auth-messages";
import { BASE_PATH } from "@/lib/base-path";
import { getSiteUrl, getSupabaseConfig } from "@/lib/env";
import { getBrowserSupabase } from "@/lib/supabase/browser";
import { cleanText } from "@/lib/validate";

/** Aceita só caminhos internos (ex.: /candidato/). Bloqueia URLs externas e "//". */
function safeNext(value: FormDataEntryValue | null): string | null {
  if (typeof value !== "string") return null;
  if (!value.startsWith("/") || value.startsWith("//") || value.includes("\\")) return null;
  return value.slice(0, 300);
}

type PerfilPendente = { phone: string | null; whatsapp: string | null; city_id: number | null };

/**
 * Conclui o cadastro depois da confirmação do e-mail: cria o perfil e aplica os dados
 * guardados no cadastro (telefone, WhatsApp, cidade). Devolve a próxima tela guardada.
 */
async function concluirCadastroPendente(): Promise<string | null> {
  const supabase = getBrowserSupabase();
  if (!supabase) return null;
  const { data: auth } = await supabase.auth.getUser();
  const user = auth.user;
  if (!user) return null;

  const meta = (user.user_metadata ?? {}) as { pendente_perfil?: PerfilPendente | null; proxima_tela?: string | null };
  await supabase.rpc("ensure_my_profile", { p_full_name: "" });

  if (meta.pendente_perfil) {
    await supabase.from("profiles").update(meta.pendente_perfil).eq("id", user.id);
    await supabase.auth.updateUser({ data: { pendente_perfil: null } });
  }
  const proxima = safeNext(meta.proxima_tela ?? null);
  if (meta.proxima_tela) await supabase.auth.updateUser({ data: { proxima_tela: null } });
  return proxima;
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
  if (error) return `/entrar/?motivo=${motivoDoErroDeLogin(error.message)}`;

  const proxima = await concluirCadastroPendente();
  if (next) return next;
  if (proxima) return proxima;
  const user = await getCurrentUser();
  return user?.role === "admin" ? "/admin/" : "/candidato/";
}

/** Chamada quando o link de confirmação é aberto: a sessão já existe, então só conclui o cadastro. */
export async function continuarAposConfirmacaoAction(): Promise<string> {
  const supabase = getBrowserSupabase();
  if (!supabase) return "/entrar/?motivo=configuracao";
  const { data } = await supabase.auth.getSession();
  if (!data.session) return "/entrar/?motivo=link-expirado";

  const proxima = await concluirCadastroPendente();
  if (proxima) return proxima;
  const user = await getCurrentUser();
  return user?.role === "admin" ? "/admin/" : "/candidato/";
}

/** Inicia o login com Google. O Google volta para /entrar, que conclui o cadastro (ver continuarAposConfirmacaoAction). */
export async function entrarComGoogleAction(): Promise<string | null> {
  const supabase = getBrowserSupabase();
  if (!supabase) return "Serviço indisponível no momento.";
  // Antes de redirecionar, confere se o Google está ativado no projeto (evita a página de erro do Supabase)
  const config = getSupabaseConfig();
  if (config) {
    try {
      const resposta = await fetch(`${config.url}/auth/v1/settings`, { headers: { apikey: config.anonKey } });
      const ajustes = (await resposta.json()) as { external?: { google?: boolean } };
      if (ajustes.external?.google === false) return "O login com Google ainda não está ativado. Entre com e-mail e senha por enquanto.";
    } catch {
      // se não conseguir conferir, segue o fluxo normal
    }
  }
  const { error } = await supabase.auth.signInWithOAuth({
    provider: "google",
    options: { redirectTo: `${getSiteUrl()}${BASE_PATH}/entrar/?motivo=google` },
  });
  return error ? "Não foi possível entrar com Google agora. Tente de novo em instantes." : null;
}

/** Envia o link para criar uma nova senha. Devolve a mensagem para a tela. */
export async function pedirRecuperacaoAction(email: string): Promise<string> {
  const e = cleanText(email, 120);
  if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(e)) return "Digite o e-mail da sua conta para receber o link.";
  const supabase = getBrowserSupabase();
  if (!supabase) return "Serviço indisponível no momento.";
  const { error } = await supabase.auth.resetPasswordForEmail(e, { redirectTo: `${getSiteUrl()}${BASE_PATH}/redefinir-senha/` });
  if (error) return mensagemDeReenvio(error.message);
  return "Se existir uma conta com esse e-mail, enviamos o link para criar uma nova senha. Veja também a caixa de spam.";
}

/** Reenvia o e-mail de confirmação. Devolve a mensagem para a tela. */
export async function reenviarConfirmacaoAction(email: string): Promise<string> {
  const e = cleanText(email, 120);
  if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(e)) return "Informe o e-mail usado no cadastro.";
  const supabase = getBrowserSupabase();
  if (!supabase) return "Serviço indisponível no momento.";
  const { error } = await supabase.auth.resend({
    type: "signup",
    email: e,
    options: { emailRedirectTo: `${getSiteUrl()}${BASE_PATH}/entrar/` },
  });
  if (error) return mensagemDeReenvio(error.message);
  return "Enviamos um novo e-mail de confirmação. Veja também a caixa de spam.";
}

export async function signOutAction(): Promise<string> {
  const supabase = getBrowserSupabase();
  if (supabase) await supabase.auth.signOut();
  return "/";
}
