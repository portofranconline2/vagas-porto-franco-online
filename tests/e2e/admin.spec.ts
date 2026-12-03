import { expect, test } from "@playwright/test";
import { credentials, login } from "./auth";

/** Administrador: altera o título da home, confere no site e restaura o valor original. */

const admin = credentials("TEST_ADMIN");
test.skip(!admin, "defina TEST_ADMIN_EMAIL e TEST_ADMIN_PASSWORD para rodar este teste");

test("admin altera o título da home e o site reflete a mudança", async ({ page }) => {
  await login(page, admin!.email, admin!.password);
  await page.goto("./admin/conteudo");

  const campo = page.locator("#hero_title");
  const original = await campo.inputValue();
  const novo = `Teste automático ${Date.now()}`;

  try {
    await campo.fill(novo);
    await page.getByRole("button", { name: "Salvar alterações" }).click();
    await expect(page.getByText("Conteúdo salvo.")).toBeVisible();

    await page.goto("./");
    await expect(page.getByRole("heading", { level: 1 })).toHaveText(novo);
  } finally {
    // Restaura o título original, mesmo se o teste falhar no meio.
    await page.goto("./admin/conteudo");
    await page.locator("#hero_title").fill(original);
    await page.getByRole("button", { name: "Salvar alterações" }).click();
    await expect(page.getByText("Conteúdo salvo.")).toBeVisible();
  }
});

test("admin vê os contadores do painel", async ({ page }) => {
  await login(page, admin!.email, admin!.password);
  await page.goto("./admin");
  await expect(page.getByText("Vagas aguardando aprovação")).toBeVisible();
  await expect(page.getByText("Empresas aguardando aprovação")).toBeVisible();
});
