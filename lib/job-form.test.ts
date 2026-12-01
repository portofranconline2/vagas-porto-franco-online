import { describe, expect, it } from "vitest";
import { parseJobForm } from "@/lib/job-form";

function base(extra: Record<string, string> = {}): FormData {
  const f = new FormData();
  const values: Record<string, string> = {
    title: "Auxiliar administrativo",
    categoria: "administrativo",
    cidade: "porto-franco",
    contratacao: "CLT",
    modalidade: "PRESENCIAL",
    salario_min: "1500",
    salario_max: "1800",
    vagas: "2",
    prazo: "2030-01-31",
    descricao: "Atendimento e rotinas administrativas da loja.",
    ...extra,
  };
  for (const [k, v] of Object.entries(values)) f.set(k, v);
  return f;
}

const today = new Date("2026-12-01T12:00:00Z");

describe("parseJobForm", () => {
  it("aceita uma vaga completa e válida", () => {
    const r = parseJobForm(base(), today);
    expect(r.ok).toBe(true);
    if (r.ok) {
      expect(r.data.salaryMin).toBe(1500);
      expect(r.data.positions).toBe(2);
      expect(r.data.deadline).toBe("2030-01-31");
    }
  });

  it("aceita salário com vírgula decimal", () => {
    const r = parseJobForm(base({ salario_min: "1500,50" }), today);
    expect(r.ok && r.data.salaryMin).toBe(1500.5);
  });

  it("recusa título curto, categoria e cidade inválidas", () => {
    expect(parseJobForm(base({ title: "ab" }), today).ok).toBe(false);
    expect(parseJobForm(base({ categoria: "inventada" }), today).ok).toBe(false);
    expect(parseJobForm(base({ cidade: "marte" }), today).ok).toBe(false);
  });

  it("recusa salário mínimo maior que o máximo e valores negativos", () => {
    const r1 = parseJobForm(base({ salario_min: "3000", salario_max: "1000" }), today);
    expect(r1.ok).toBe(false);
    expect(parseJobForm(base({ salario_min: "-5" }), today).ok).toBe(false);
  });

  it("recusa prazo no passado ou em formato errado", () => {
    expect(parseJobForm(base({ prazo: "2026-01-01" }), today).ok).toBe(false);
    expect(parseJobForm(base({ prazo: "31/01/2030" }), today).ok).toBe(false);
  });

  it("recusa número de vagas fora de 1 a 999", () => {
    expect(parseJobForm(base({ vagas: "0" }), today).ok).toBe(false);
    expect(parseJobForm(base({ vagas: "1000" }), today).ok).toBe(false);
  });

  it("recusa descrição curta", () => {
    expect(parseJobForm(base({ descricao: "curta" }), today).ok).toBe(false);
  });

  it("recusa contratação e modalidade fora da lista", () => {
    expect(parseJobForm(base({ contratacao: "ESCRAVO" }), today).ok).toBe(false);
    expect(parseJobForm(base({ modalidade: "MARTE" }), today).ok).toBe(false);
  });
});
