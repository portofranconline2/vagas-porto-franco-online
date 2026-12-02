import type { NextConfig } from "next";

/**
 * Site estático para o GitHub Pages. Quando publicado em github.io/<repo>,
 * defina BASE_PATH=/<repo> no build (o workflow já faz isso).
 */
const basePath = process.env.BASE_PATH ?? "";

const nextConfig: NextConfig = {
  reactStrictMode: true,
  output: "export",
  trailingSlash: true,
  basePath,
  env: { NEXT_PUBLIC_BASE_PATH: basePath },
  // Evita que o Turbopack use um package-lock.json de uma pasta pai
  turbopack: { root: process.cwd() },
  poweredByHeader: false,
  images: { unoptimized: true },
};

export default nextConfig;
