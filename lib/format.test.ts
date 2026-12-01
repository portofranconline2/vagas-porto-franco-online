import { describe, expect, it } from "vitest";
import { formatSalaryRange, slugify } from "@/lib/format";

describe("formatSalaryRange", () => {
  it("retorna null quando nenhum valor foi informado", () => {
    expect(formatSalaryRange(null, null)).toBeNull();
  });

  it("mostra faixa quando há mínimo e máximo diferentes", () => {
    expect(formatSalaryRange(1500, 2500)).toMatch(/R\$\s?1\.500 a R\$\s?2\.500/);
  });

  it("mostra um valor único quando min e max são iguais ou só um foi informado", () => {
    expect(formatSalaryRange(1500, 1500)).toMatch(/R\$\s?1\.500$/);
    expect(formatSalaryRange(1800, null)).toMatch(/R\$\s?1\.800$/);
  });
});

describe("slugify", () => {
  it("gera slug amigável sem acentos", () => {
    expect(slugify("Auxiliar Administrativo — Porto Franco")).toBe("auxiliar-administrativo-porto-franco");
    expect(slugify("Atendente de Loja Ç")).toBe("atendente-de-loja-c");
  });

  it("limita o tamanho e remove hífens nas bordas", () => {
    expect(slugify("  --  vaga  --  ")).toBe("vaga");
    expect(slugify("x".repeat(200)).length).toBeLessThanOrEqual(80);
  });
});
