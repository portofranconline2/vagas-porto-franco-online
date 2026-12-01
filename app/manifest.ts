import type { MetadataRoute } from "next";

/** PWA: permite "Adicionar à tela inicial" no celular. */
export default function manifest(): MetadataRoute.Manifest {
  return {
    name: "Vagas Porto Franco Online",
    short_name: "Vagas PF",
    description: "Portal de empregos de Porto Franco e região.",
    start_url: "/",
    scope: "/",
    display: "standalone",
    orientation: "portrait",
    background_color: "#f5f9fb",
    theme_color: "#0479a6",
    lang: "pt-BR",
    icons: [
      { src: "/brand/icon-192.png", sizes: "192x192", type: "image/png", purpose: "any" },
      { src: "/brand/icon-512.png", sizes: "512x512", type: "image/png", purpose: "any" },
    ],
  };
}
