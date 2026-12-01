import { describe, expect, it } from "vitest";
import { buildJobPostingJsonLd } from "@/lib/seo";
import type { JobDetail } from "@/types/database";

interface JobPostingLd {
  "@type": string;
  employmentType: string;
  totalJobOpenings: number;
  jobLocationType?: string;
  hiringOrganization: { name: string };
  jobLocation: { address: { addressLocality: string } };
  baseSalary?: { currency: string; value: { minValue?: number; maxValue?: number; unitText: string } };
}

const asLd = (job: JobDetail) => buildJobPostingJsonLd(job) as unknown as JobPostingLd;

const base: JobDetail = {
  id: "11111111-1111-1111-1111-111111111111",
  title: "Auxiliar administrativo",
  slug: "auxiliar-administrativo-porto-franco",
  city: { name: "Porto Franco", state: "MA" },
  neighborhood: "Centro",
  company: { trade_name: "Loja X", logo_url: null, is_verified: true },
  category: { name: "Administrativo", slug: "administrativo" },
  contract_type: "CLT",
  work_model: "PRESENCIAL",
  salary_min: 1500,
  salary_max: 2000,
  featured: false,
  published_at: "2026-11-30T12:00:00.000Z",
  deadline: "2026-12-31",
  description: "Atendimento e rotinas administrativas da loja.",
  responsibilities: null,
  requirements: null,
  benefits: null,
  education_level: "Ensino médio completo",
  experience: null,
  positions: 2,
  created_at: "2026-11-29T12:00:00.000Z",
  company_id: "22222222-2222-2222-2222-222222222222",
};

describe("buildJobPostingJsonLd", () => {
  it("gera JobPosting com tipo, empresa e local", () => {
    const ld = asLd(base);
    expect(ld["@type"]).toBe("JobPosting");
    expect(ld.hiringOrganization.name).toBe("Loja X");
    expect(ld.jobLocation.address.addressLocality).toBe("Porto Franco");
    expect(ld.employmentType).toBe("FULL_TIME");
    expect(ld.totalJobOpenings).toBe(2);
  });

  it("inclui faixa salarial em BRL quando informada", () => {
    const ld = asLd(base);
    expect(ld.baseSalary?.currency).toBe("BRL");
    expect(ld.baseSalary?.value).toMatchObject({ minValue: 1500, maxValue: 2000, unitText: "MONTH" });
  });

  it("omite salário quando não informado e marca trabalho remoto", () => {
    const ld = asLd({ ...base, salary_min: null, salary_max: null, work_model: "REMOTO" });
    expect(ld.baseSalary).toBeUndefined();
    expect(ld.jobLocationType).toBe("TELECOMMUTE");
  });
});
