import { BASE_PATH } from "@/lib/base-path";
import { getSiteUrl } from "@/lib/env";
import { getBrowserSupabase } from "@/lib/supabase/browser";
import { cleanText } from "@/lib/validate";

/** Cria a conta de candidato. Devolve o caminho da próxima tela. */
export async function signUpCandidateAction(formData: FormData): Promise<string> {
  const get = (n: string) => (typeof formData.get(n) === "string" ? (formData.get(n) as string) : "");
  const name = cleanText(get("full_name"), 120);
  const email = cleanText(get("email"), 120);
  const password = get("password");
  const phone = cleanText(get("phone"), 20) || null;
  const whatsapp = cleanText(get("whatsapp"), 20) || null;
  const cityId = Number.parseInt(get("city_id"), 10);
  const empresa = get("perfil") === "empresa";
  const proximaTela = empresa ? "/empresa/cadastro/?ok=conta" : "/candidato/?ok=perfil";

  if (name.length < 3) return "/cadastro/?erro=nome";
  if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) return "/cadastro/?erro=email";
  if (password.length < 8) return "/cadastro/?erro=senha";

  const supabase = getBrowserSupabase();
  if (!supabase) return "/cadastro/?erro=servico";

  // O link do e-mail volta para a tela de entrar do site (e não para a URL padrão do projeto).
  // Telefone, WhatsApp, cidade e próxima tela ficam guardados na conta até a primeira entrada confirmada.
  const { data, error } = await supabase.auth.signUp({
    email,
    password,
    options: {
      emailRedirectTo: `${getSiteUrl()}${BASE_PATH}/entrar/`,
      data: {
        full_name: name,
        pendente_perfil: { phone, whatsapp, city_id: Number.isFinite(cityId) ? cityId : null },
        proxima_tela: proximaTela,
      },
    },
  });
  if (error) return `/cadastro/?erro=${encodeURIComponent(error.message)}`;

  if (!data.session) {
    // Confirmação de e-mail ativa no projeto: o perfil é concluído quando o link for aberto.
    return `/entrar/?motivo=confirmar-email&next=${encodeURIComponent(proximaTela)}`;
  }

  await supabase.rpc("ensure_my_profile", { p_full_name: name });
  await supabase
    .from("profiles")
    .update({ phone, whatsapp, city_id: Number.isFinite(cityId) ? cityId : null })
    .eq("id", data.session.user.id);

  return proximaTela;
}
