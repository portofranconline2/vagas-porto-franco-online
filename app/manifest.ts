import type { MetadataRoute } from "next";
import { assetUrl, BASE_PATH } from "@/lib/base-path";

export const dynamic = "force-static";

/** PWA: permite "Adicionar à tela inicial" no celular. */
export default function manifest(): MetadataRoute.Manifest {
  return {
    name: "Vagas Porto Franco Online",
    short_name: "Vagas PF",
    description: "Portal de empregos de Porto Franco e região.",
    start_url: `${BASE_PATH}/`,
    scope: `${BASE_PATH}/`,
    display: "standalone",
    orientation: "portrait",
    background_color: "#f5f9fb",
    theme_color: "#0479a6",
    lang: "pt-BR",
    icons: [
      { src: assetUrl("/brand/icon-192.png"), sizes: "192x192", type: "image/png", purpose: "any" },
      { src: assetUrl("/brand/icon-512.png"), sizes: "512x512", type: "image/png", purpose: "any" },
    ],
  };
}
