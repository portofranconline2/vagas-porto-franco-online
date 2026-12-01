const BRL = new Intl.NumberFormat("pt-BR", { style: "currency", currency: "BRL", maximumFractionDigits: 0 });
const DATE = new Intl.DateTimeFormat("pt-BR", { day: "2-digit", month: "short", year: "numeric" });

/** Formata a faixa salarial; retorna null quando nenhum valor foi informado. */
export function formatSalaryRange(min: number | null, max: number | null): string | null {
  if (min == null && max == null) return null;
  if (min != null && max != null && min !== max) return `${BRL.format(min)} a ${BRL.format(max)}`;
  return BRL.format((min ?? max) as number);
}

export function formatDate(iso: string): string {
  return DATE.format(new Date(iso));
}

/** Converte um texto livre em slug de URL amigável (sem acentos). */
export function slugify(text: string): string {
  return text
    .normalize("NFD")
    .replace(/[̀-ͯ]/g, "")
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-+|-+$/g, "")
    .slice(0, 80);
}
