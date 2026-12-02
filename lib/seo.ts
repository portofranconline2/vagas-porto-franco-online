import type { JobDetail } from "@/types/database";
import { getSiteUrl } from "@/lib/env";

const CONTRACT_SCHEMA: Record<string, string> = {
  CLT: "FULL_TIME",
  ESTAGIO: "INTERN",
  TEMPORARIO: "TEMPORARY",
  PJ: "CONTRACTOR",
  AUTONOMO: "CONTRACTOR",
  APRENDIZ: "TRAINEE",
};

const WORK_SCHEMA_REMOTE: Record<string, boolean> = { REMOTO: true };

/** Dados estruturados schema.org/JobPosting para o Google Jobs. */
export function buildJobPostingJsonLd(job: JobDetail) {
  const base = getSiteUrl();
  const city = job.city ? `${job.city.name}` : "Porto Franco";
  const state = job.city?.state ?? "MA";

  const data: Record<string, unknown> = {
    "@context": "https://schema.org",
    "@type": "JobPosting",
    title: job.title,
    description: job.description,
    datePosted: job.published_at ?? job.created_at,
    employmentType: CONTRACT_SCHEMA[job.contract_type] ?? "OTHER",
    hiringOrganization: {
      "@type": "Organization",
      name: job.company?.trade_name ?? "Empresa",
      ...(job.company?.logo_url ? { logo: job.company.logo_url } : {}),
    },
    url: `${base}/vaga/?s=${job.slug}`,
    identifier: { "@type": "PropertyValue", name: "Vagas Porto Franco Online", value: job.id },
    jobLocation: {
      "@type": "Place",
      address: {
        "@type": "PostalAddress",
        addressLocality: city,
        addressRegion: state,
        addressCountry: "BR",
      },
    },
    totalJobOpenings: job.positions,
  };

  if (job.deadline) data.validThrough = new Date(`${job.deadline}T23:59:59-03:00`).toISOString();
  if (WORK_SCHEMA_REMOTE[job.work_model]) data.jobLocationType = "TELECOMMUTE";
  if (job.salary_min != null || job.salary_max != null) {
    data.baseSalary = {
      "@type": "MonetaryAmount",
      currency: "BRL",
      value: {
        "@type": "QuantitativeValue",
        ...(job.salary_min != null ? { minValue: job.salary_min } : {}),
        ...(job.salary_max != null ? { maxValue: job.salary_max } : {}),
        unitText: "MONTH",
      },
    };
  }
  return data;
}
