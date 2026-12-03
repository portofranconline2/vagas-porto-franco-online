import { describe, expect, it } from "vitest";
import { mensagemDeReenvio, motivoDoErroDeLogin } from "@/lib/auth-messages";

describe("motivoDoErroDeLogin", () => {
  it("diferencia e-mail não confirmado de senha errada", () => {
    expect(motivoDoErroDeLogin("Email not confirmed")).toBe("nao-confirmado");
    expect(motivoDoErroDeLogin("Invalid login credentials")).toBe("credenciais");
  });

  it("trata erro vazio como credenciais", () => {
    expect(motivoDoErroDeLogin(null)).toBe("credenciais");
    expect(motivoDoErroDeLogin(undefined)).toBe("credenciais");
  });
});

describe("mensagemDeReenvio", () => {
  it("explica o limite de envios", () => {
    expect(mensagemDeReenvio("email rate limit exceeded")).toMatch(/Aguarde/);
  });

  it("usa uma mensagem genérica para outros erros", () => {
    expect(mensagemDeReenvio("algum erro")).toMatch(/Não foi possível/);
  });
});
