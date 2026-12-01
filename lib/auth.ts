import { redirect } from "next/navigation";
import { createSupabaseServerClient } from "@/lib/supabase/server";

export interface CurrentUser {
  id: string;
  email: string | undefined;
  role: "candidate" | "company" | "admin";
}

/** Usuário logado com o papel lido do banco (nunca do formulário ou do navegador). */
export async function getCurrentUser(): Promise<CurrentUser | null> {
  const supabase = await createSupabaseServerClient();
  if (!supabase) return null;

  const { data: auth } = await supabase.auth.getUser();
  if (!auth.user) return null;

  const { data: profile } = await supabase
    .from("profiles")
    .select("role")
    .eq("id", auth.user.id)
    .maybeSingle();

  const role = (profile?.role ?? "candidate") as CurrentUser["role"];
  return { id: auth.user.id, email: auth.user.email, role };
}

/** Use em páginas e ações do painel. Redireciona quem não é administrador. */
export async function requireAdmin(): Promise<CurrentUser> {
  const user = await getCurrentUser();
  if (!user) redirect("/entrar?motivo=login");
  if (user.role !== "admin") redirect("/entrar?motivo=sem-permissao");
  return user;
}
