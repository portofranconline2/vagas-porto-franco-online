"use server";

import { redirect } from "next/navigation";
import { getCurrentUser } from "@/lib/auth";
import { createSupabaseServerClient } from "@/lib/supabase/server";
import { cleanText } from "@/lib/validate";

/** Aceita só caminhos internos (ex.: /vagas/x). Bloqueia URLs externas e "//". */
function safeNext(value: FormDataEntryValue | null): string | null {
  if (typeof value !== "string") return null;
  if (!value.startsWith("/") || value.startsWith("//") || value.includes("\\")) return null;
  return value.slice(0, 300);
}

export async function signInAction(formData: FormData) {
  const email = cleanText(formData.get("email"), 120);
  const password = typeof formData.get("password") === "string" ? (formData.get("password") as string) : "";
  const next = safeNext(formData.get("next"));
  if (!email || !password) redirect("/entrar?motivo=dados");

  const supabase = await createSupabaseServerClient();
  if (!supabase) redirect("/entrar?motivo=configuracao");

  const { error } = await supabase.auth.signInWithPassword({ email, password });
  if (error) redirect("/entrar?motivo=credenciais");

  // Cria o perfil de candidato na primeira entrada (função do banco, sem trigger global).
  await supabase.rpc("ensure_my_profile", { p_full_name: "" });

  if (next) redirect(next);
  const user = await getCurrentUser();
  redirect(user?.role === "admin" ? "/admin" : "/candidato");
}

export async function signOutAction() {
  const supabase = await createSupabaseServerClient();
  if (supabase) await supabase.auth.signOut();
  redirect("/");
}
