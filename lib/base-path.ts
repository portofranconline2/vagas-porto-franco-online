/** Caminho base do site (vazio em desenvolvimento; /<repo> no GitHub Pages). */
export const BASE_PATH: string = process.env.NEXT_PUBLIC_BASE_PATH ?? "";

/** Monta o endereço de um arquivo da pasta public (URLs externas ficam como estão). */
export function assetUrl(path: string): string {
  return path.startsWith("/") ? `${BASE_PATH}${path}` : path;
}
