/** Validação de entrada. Tudo que vem do formulário do admin passa por aqui. */

const HEX = /^#[0-9a-fA-F]{6}$/;

export function isHexColor(value: unknown): value is string {
  return typeof value === "string" && HEX.test(value);
}

/** Retorna a cor se válida, senão o padrão. */
export function safeColor(value: unknown, fallback: string): string {
  return isHexColor(value) ? value.toLowerCase() : fallback;
}

/** Texto sem caracteres de controle, aparado e limitado. */
export function cleanText(value: unknown, max: number, fallback = ""): string {
  if (typeof value !== "string") return fallback;
  const cleaned = value.replace(/[\u0000-\u001f\u007f]/g, " ").replace(/\s+/g, " ").trim();
  return cleaned ? cleaned.slice(0, max) : fallback;
}

/** Aceita apenas http(s) absoluto ou caminho relativo do próprio site. Nunca javascript:. */
export function safeUrl(value: unknown, fallback = ""): string {
  if (typeof value !== "string") return fallback;
  const v = value.trim();
  if (v === "") return fallback;
  if (v.startsWith("/") && !v.startsWith("//")) return v.slice(0, 500);
  try {
    const url = new URL(v);
    if (url.protocol === "https:" || url.protocol === "http:") return url.toString().slice(0, 500);
  } catch {
    return fallback;
  }
  return fallback;
}

export function toBool(value: unknown, fallback = false): boolean {
  if (value === true || value === "on" || value === "true") return true;
  if (value === false || value === "off" || value === "false") return false;
  return fallback;
}
