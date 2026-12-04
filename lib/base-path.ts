/** Caminho base do site (vazio em desenvolvimento; /<repo> no GitHub Pages). */
export const BASE_PATH: string = process.env.NEXT_PUBLIC_BASE_PATH ?? "";

/** Monta o endereço de um arquivo da pasta public (URLs externas ficam como estão). */
export function assetUrl(path: string): string {
  return path.startsWith("/") ? `${BASE_PATH}${path}` : path;
}

/**
 * Garante o caminho do projeto (ex.: /vagas-porto-franco-online) antes de um endereço interno.
 * O router.push do Next não acrescenta esse caminho sozinho no GitHub Pages; sem ele a página vira 404.
 */
export function caminhoComBase(caminho: string): string {
  if (!caminho.startsWith("/") || caminho.startsWith("//")) return caminho;
  if (!BASE_PATH || caminho === BASE_PATH || caminho.startsWith(`${BASE_PATH}/`)) return caminho;
  return `${BASE_PATH}${caminho}`;
}
