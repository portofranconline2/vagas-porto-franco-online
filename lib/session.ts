import { getBrowserSupabase } from "@/lib/supabase/browser";

export type Role = "candidate" | "company" | "admin";

export interface CurrentUser {
  id: string;
  email: string | undefined;
  role: Role;
}

/** Usuário logado com o papel lido do banco (RLS impede que o navegador altere o próprio papel). */
export async function getCurrentUser(): Promise<CurrentUser | null> {
  const supabase = getBrowserSupabase();
  if (!supabase) return null;

  const { data: auth } = await supabase.auth.getUser();
  if (!auth.user) return null;

  const { data: profile } = await supabase.from("profiles").select("role").eq("id", auth.user.id).maybeSingle();
  const role = (profile?.role ?? "candidate") as Role;
  return { id: auth.user.id, email: auth.user.email, role };
}

export type GuardResult = { user: CurrentUser } | { go: string };

/** Exige login com um dos papéis permitidos. Quando não puder continuar, devolve o destino. */
export async function guard(next: string, roles: Role[]): Promise<GuardResult> {
  const user = await getCurrentUser();
  if (!user) return { go: `/entrar?motivo=login&next=${encodeURIComponent(next)}` };
  if (!roles.includes(user.role)) return { go: "/entrar?motivo=sem-permissao" };
  return { user };
}
