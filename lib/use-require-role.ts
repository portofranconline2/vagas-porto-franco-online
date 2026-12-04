"use client";

import { useEffect, useState } from "react";
import { caminhoComBase } from "@/lib/base-path";
import { useRouter } from "next/navigation";
import { getCurrentUser, type CurrentUser, type Role } from "@/lib/session";

/** Protege uma tela no navegador: manda para o login ou para "sem permissão" quando for o caso. */
export function useRequireRole(roles: Role[], next: string) {
  const router = useRouter();
  const [user, setUser] = useState<CurrentUser | null>(null);
  const rolesKey = roles.join(",");

  useEffect(() => {
    let alive = true;
    (async () => {
      const current = await getCurrentUser();
      if (!alive) return;
      if (!current) {
        router.replace(caminhoComBase(`/entrar?motivo=login&next=${encodeURIComponent(next)}`));
        return;
      }
      if (!rolesKey.split(",").includes(current.role)) {
        router.replace(caminhoComBase("/entrar?motivo=sem-permissao"));
        return;
      }
      setUser(current);
    })();
    return () => {
      alive = false;
    };
  }, [router, next, rolesKey]);

  return user;
}
