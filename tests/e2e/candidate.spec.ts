import { expect, test } from "@playwright/test";
import { credentials, login } from "./auth";

/** Candidato: candidatura com e análise do consentimento, e bloqueio de candidatura duplicada. */

const cand = credentials("TEST_CANDIDATE");
test.skip(!cand, "defina TEST_CANDIDATE_EMAIL e TEST_CANDIDATE_PASSWORD para rodar este teste");

const VAGA = "./vaga/?s=dev-auxiliar-administrativo-teste";

test("candidato se candidata com autorização e vê a candidatura", async ({ page }) => {
  await login(page, cand!.email, cand!.password);
  await page.goto(VAGA);
  test.skip(await page.getByText("Entrar para se candidatar").isVisible(), "a vaga de teste não está publicada");

  await page.getByLabel(/Autorizo a empresa a ver meu/).check();
  await page.getByRole("button", { name: "Candidatar-se" }).click();

  // Em execuções repetidas, a vaga já pode ter candidatura do mesmo usuário: também é um resultado válido.
  const enviada = page.getByText("Candidatura enviada com sucesso.");
  const jaExiste = page.getByText("Você já se candidatou a esta vaga.");
  await expect(enviada.or(jaExiste)).toBeVisible({ timeout: 20_000 });
  if (await enviada.isVisible()) {
    await expect(page.getByText("Auxiliar administrativo").first()).toBeVisible();
  }
});

test("segunda candidatura para a mesma vaga é bloqueada", async ({ page }) => {
  await login(page, cand!.email, cand!.password);
  await page.goto(VAGA);
  test.skip(await page.getByText("Entrar para se candidatar").isVisible(), "a vaga de teste não está publicada");

  await page.getByRole("button", { name: "Candidatar-se" }).click();
  await expect(page.getByText(/já se candidatou/i)).toBeVisible();
});

test("candidato não acessa o painel administrativo", async ({ page }) => {
  await login(page, cand!.email, cand!.password);
  await page.goto("./admin");
  await expect(page).toHaveURL(/\/entrar\?motivo=sem-permissao/);
});
