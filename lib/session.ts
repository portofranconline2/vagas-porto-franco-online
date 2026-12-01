import { redirect } from "next/navigation";
import { getCurrentUser, type CurrentUser } from "@/lib/auth";

/** Exige login. Quem não entrou vai para /entrar, e volta para a página depois. */
export async function requireUser(next: string): Promise<CurrentUser> {
  const user = await getCurrentUser();
  if (!user) redirect(`/entrar?motivo=login&next=${encodeURIComponent(next)}`);
  return user;
}

/** Exige login com um dos papéis permitidos. */
export async function requireRole(next: string, roles: CurrentUser["role"][]): Promise<CurrentUser> {
  const user = await requireUser(next);
  if (!roles.includes(user.role)) redirect("/entrar?motivo=sem-permissao");
  return user;
}
