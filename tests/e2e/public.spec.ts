import { expect, test } from "@playwright/test";

/** Visitante sem login: páginas públicas, proteção de rotas e SEO. */

test("home mostra o título, a marca e a busca", async ({ page }) => {
  await page.goto("./");
  await expect(page.getByRole("heading", { level: 1 })).toBeVisible();
  await expect(page.getByText("@portofranco.online").first()).toBeVisible();
  await expect(page.getByRole("button", { name: "Buscar vagas" })).toBeVisible();
});

test("busca de vagas responde com filtros na URL", async ({ page }) => {
  await page.goto("./vagas?cidade=porto-franco&ordem=salary");
  await expect(page.getByRole("heading", { level: 1, name: "Vagas de emprego" })).toBeVisible();
  await expect(page.getByText(/vagas? encontrad/)).toBeVisible();
});

test("vaga de teste abre com dados estruturados (JobPosting)", async ({ page }) => {
  await page.goto("./vaga/?s=dev-auxiliar-administrativo-teste");
  const titulo = page.getByRole("heading", { level: 1 });
  await expect(titulo).toBeVisible();
  test.skip((await titulo.textContent())?.includes("não encontrada") ?? false, "vaga de teste não existe neste banco");
  await expect(titulo).toContainText("Auxiliar administrativo");
  const ld = await page.locator('script[type="application/ld+json"]').first().textContent();
  expect(JSON.parse(ld ?? "{}")["@type"]).toBe("JobPosting");
});

test("vaga inexistente mostra aviso amigável", async ({ page }) => {
  await page.goto("./vaga/?s=nao-existe-de-verdade");
  await expect(page.getByRole("heading", { level: 1, name: "Vaga não encontrada" })).toBeVisible();
});

test("página inexistente responde 404 com página amigável", async ({ page }) => {
  const res = await page.goto("./pagina-que-nao-existe-de-verdade/");
  expect(res?.status()).toBe(404);
  await expect(page.getByText("Página não encontrada")).toBeVisible();
});

test("áreas privadas redirecionam para o login", async ({ page }) => {
  for (const path of ["./admin", "./candidato", "./empresa", "./empresa/vagas/nova"]) {
    await page.goto(path);
    await expect(page).toHaveURL(/\/entrar/);
  }
});

test("tela de login e de cadastro têm os campos obrigatórios", async ({ page }) => {
  await page.goto("./entrar");
  await expect(page.getByLabel("E-mail")).toBeVisible();
  await expect(page.getByLabel("Senha")).toBeVisible();

  await page.goto("./cadastro");
  await expect(page.getByLabel("Nome completo")).toBeVisible();
  await expect(page.getByLabel(/Senha \(mínimo 8/)).toBeVisible();
});

test("robots bloqueia áreas privadas e publica o sitemap", async ({ request }) => {
  const robots = await (await request.get("./robots.txt")).text();
  expect(robots).toContain("Disallow: /admin");
  expect(robots).toContain("Sitemap:");
  const sitemap = await request.get("./sitemap.xml");
  expect(sitemap.status()).toBe(200);
});
