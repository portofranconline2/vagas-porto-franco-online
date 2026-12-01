import { describe, expect, it } from "vitest";
import { cleanText, isHexColor, safeColor, safeUrl, toBool } from "@/lib/validate";

describe("isHexColor / safeColor", () => {
  it("aceita apenas #RRGGBB", () => {
    expect(isHexColor("#0479a6")).toBe(true);
    expect(isHexColor("#0479A6")).toBe(true);
    expect(isHexColor("red")).toBe(false);
    expect(isHexColor("#fff")).toBe(false);
    expect(isHexColor("url(evil)")).toBe(false);
  });

  it("usa o padrão quando a cor é inválida", () => {
    expect(safeColor("#AABBCC", "#000000")).toBe("#aabbcc");
    expect(safeColor("javascript:alert(1)", "#000000")).toBe("#000000");
  });
});

describe("safeUrl", () => {
  it("aceita http, https e caminhos internos", () => {
    expect(safeUrl("https://instagram.com/portofranco.online")).toBe("https://instagram.com/portofranco.online");
    expect(safeUrl("/vagas?q=x")).toBe("/vagas?q=x");
  });

  it("bloqueia javascript:, data: e protocolo-relativo", () => {
    expect(safeUrl("javascript:alert(1)", "/fallback")).toBe("/fallback");
    expect(safeUrl("data:text/html,<script>", "/fallback")).toBe("/fallback");
    expect(safeUrl("//evil.com", "/fallback")).toBe("/fallback");
  });

  it("retorna o padrão para vazio ou não-texto", () => {
    expect(safeUrl("", "/x")).toBe("/x");
    expect(safeUrl(123, "/x")).toBe("/x");
  });
});

describe("cleanText", () => {
  it("remove controles, normaliza espaços e limita o tamanho", () => {
    expect(cleanText("  oi\u0000\n  mundo  ", 50)).toBe("oi mundo");
    expect(cleanText("a".repeat(300), 10)).toHaveLength(10);
  });

  it("usa o padrão para texto vazio ou não-texto", () => {
    expect(cleanText("   ", 10, "padrão")).toBe("padrão");
    expect(cleanText(null, 10, "padrão")).toBe("padrão");
  });
});

describe("toBool", () => {
  it("interpreta checkbox de formulário e booleanos", () => {
    expect(toBool("on")).toBe(true);
    expect(toBool(true)).toBe(true);
    expect(toBool(undefined)).toBe(false);
    expect(toBool("off")).toBe(false);
  });
});
