import type { Page } from "@playwright/test";

/** Lê as credenciais de teste do ambiente (informadas no terminal, nunca gravadas no projeto). */
export function credentials(prefix: "TEST_ADMIN" | "TEST_CANDIDATE") {
  const email = process.env[`${prefix}_EMAIL`];
  const password = process.env[`${prefix}_PASSWORD`];
  return email && password ? { email, password } : null;
}

/** Entra pelo formulário da página /entrar. */
export async function login(page: Page, email: string, password: string) {
  await page.goto("./entrar");
  await page.getByLabel("E-mail").fill(email);
  await page.getByLabel("Senha").fill(password);
  await page.getByRole("button", { name: "Entrar" }).click();
  await page.waitForURL((url) => !url.pathname.startsWith("/entrar"), { timeout: 30_000 });
}
