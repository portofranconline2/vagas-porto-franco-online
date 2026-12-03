import { describe, expect, it } from "vitest";
import { extrairVaga } from "@/lib/job-import";

const ANUNCIO = `Auxiliar administrativo
Empresa de Porto Franco contrata
Vaga CLT, presencial, 2 vagas
Salário R$ 1.500,00 a R$ 1.800,00
Responsabilidades
Atender clientes e organizar arquivos
Requisitos
Ensino médio completo
Experiência em rotinas administrativas
Benefícios
Vale transporte`;

describe("extrairVaga", () => {
  it("identifica título, cidade, contratação, modalidade e salário", () => {
    const v = extrairVaga(ANUNCIO);
    expect(v.title).toBe("Auxiliar administrativo");
    expect(v.cidade).toBe("porto-franco");
    expect(v.contratacao).toBe("CLT");
    expect(v.modalidade).toBe("PRESENCIAL");
    expect(v.salario_min).toBe("1500");
    expect(v.salario_max).toBe("1800");
    expect(v.vagas).toBe("2");
  });

  it("separa as seções de requisitos, responsabilidades e benefícios", () => {
    const v = extrairVaga(ANUNCIO);
    expect(v.responsabilidades).toBe("Atender clientes e organizar arquivos");
    expect(v.requisitos).toContain("Ensino médio completo");
    expect(v.beneficios).toBe("Vale transporte");
  });

  it("reconhece remoto, estágio e categoria pelo nome", () => {
    const v = extrairVaga("Vendedor\nVaga de vendas em Estreito, modelo remoto, estágio\nVendas e atendimento ao cliente.");
    expect(v.modalidade).toBe("REMOTO");
    expect(v.contratacao).toBe("ESTAGIO");
    expect(v.cidade).toBe("estreito");
  });

  it("não inventa campos que não estão no texto", () => {
    const v = extrairVaga("Motorista de entregas\nPrecisa de CNH categoria B e experiência.");
    expect(v.salario_min).toBeUndefined();
    expect(v.cidade).toBeUndefined();
    expect(v.vagas).toBeUndefined();
  });

  it("texto vazio ou muito curto não preenche descrição", () => {
    expect(extrairVaga("").descricao).toBeUndefined();
    expect(extrairVaga("Oi").descricao).toBeUndefined();
  });
});
