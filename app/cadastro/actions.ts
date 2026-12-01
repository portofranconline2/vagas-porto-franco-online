"use server";

import { redirect } from "next/navigation";
import { createSupabaseServerClient } from "@/lib/supabase/server";
import { cleanText } from "@/lib/validate";

export async function signUpCandidateAction(formData: FormData) {
  const get = (n: string) => (typeof formData.get(n) === "string" ? (formData.get(n) as string) : "");
  const name = cleanText(get("full_name"), 120);
  const email = cleanText(get("email"), 120);
  const password = get("password");
  const phone = cleanText(get("phone"), 20) || null;
  const whatsapp = cleanText(get("whatsapp"), 20) || null;
  const cityId = Number.parseInt(get("city_id"), 10);

  if (name.length < 3) redirect("/cadastro?erro=nome");
  if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) redirect("/cadastro?erro=email");
  if (password.length < 8) redirect("/cadastro?erro=senha");

  const supabase = await createSupabaseServerClient();
  if (!supabase) redirect("/cadastro?erro=servico");

  const { data, error } = await supabase.auth.signUp({
    email,
    password,
    options: { data: { full_name: name } },
  });
  if (error) redirect(`/cadastro?erro=${encodeURIComponent(error.message)}`);

  if (!data.session) {
    // Confirmação de e-mail ativa no projeto: o perfil é criado no primeiro login.
    redirect("/entrar?motivo=confirmar-email");
  }

  await supabase.rpc("ensure_my_profile", { p_full_name: name });
  await supabase
    .from("profiles")
    .update({ phone, whatsapp, city_id: Number.isFinite(cityId) ? cityId : null })
    .eq("id", data.session.user.id);

  redirect("/candidato?ok=perfil");
}
