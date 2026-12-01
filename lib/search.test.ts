import { describe, expect, it } from "vitest";
import { buildJobsQuery, cleanText, escapeLike, parseJobFilters } from "@/lib/search";

describe("parseJobFilters", () => {
  it("usa valores seguros quando a URL vem vazia", () => {
    const f = parseJobFilters({});
    expect(f).toEqual({
      q: "", city: "", category: "", contract: "", workModel: "", salaryMin: null,
      education: "", experience: "", posted: "", sort: "recent", page: 1,
    });
  });

  it("rejeita valores fora das listas permitidas", () => {
    const f = parseJobFilters({ contrato: "ESCRAVO", modalidade: "MARS", ordem: "drop table", data: "999" });
    expect(f.contract).toBe("");
    expect(f.workModel).toBe("");
    expect(f.sort).toBe("recent");
    expect(f.posted).toBe("");
  });

  it("aceita contratos e modalidades válidos", () => {
    const f = parseJobFilters({ contrato: "CLT", modalidade: "REMOTO", ordem: "salary", data: "7" });
    expect(f).toMatchObject({ contract: "CLT", workModel: "REMOTO", sort: "salary", posted: "7" });
  });

  it("valida salário e página numéricos", () => {
    expect(parseJobFilters({ salario: "1500" }).salaryMin).toBe(1500);
    expect(parseJobFilters({ salario: "-10" }).salaryMin).toBeNull();
    expect(parseJobFilters({ salario: "abc" }).salaryMin).toBeNull();
    expect(parseJobFilters({ salario: "99999999" }).salaryMin).toBeNull();
    expect(parseJobFilters({ pagina: "0" }).page).toBe(1);
    expect(parseJobFilters({ pagina: "3" }).page).toBe(3);
  });

  it("pega só o primeiro valor quando o parâmetro se repete", () => {
    expect(parseJobFilters({ q: ["vendedor", "outro"] }).q).toBe("vendedor");
  });

  it("limita o tamanho da busca e remove caracteres de controle", () => {
    const f = parseJobFilters({ q: "a".repeat(500) });
    expect(f.q.length).toBe(80);
    expect(cleanText("oi\u0000\n\tmundo")).toBe("oi mundo");
  });
});

describe("escapeLike", () => {
  it("escapa curingas para a busca ser literal", () => {
    expect(escapeLike("100%_ok\\")).toBe("100\\%\\_ok\\\\");
  });
});

describe("buildJobsQuery", () => {
  it("retorna /vagas sem filtros", () => {
    expect(buildJobsQuery(parseJobFilters({}))).toBe("/vagas");
  });

  it("preserva apenas os filtros preenchidos e a página", () => {
    const url = buildJobsQuery({ ...parseJobFilters({ q: "auxiliar", cidade: "estreito" }), page: 2 });
    expect(url).toBe("/vagas?q=auxiliar&cidade=estreito&pagina=2");
  });

  it("omite a ordenação padrão", () => {
    expect(buildJobsQuery({ sort: "recent" })).toBe("/vagas");
    expect(buildJobsQuery({ sort: "salary" })).toBe("/vagas?ordem=salary");
  });
});
