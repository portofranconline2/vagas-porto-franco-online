import type { Metadata, Viewport } from "next";
import type { ReactNode } from "react";
import { Footer } from "@/components/Footer";
import { Header } from "@/components/Header";
import { PageTransition } from "@/components/PageTransition";
import { getSiteUrl } from "@/lib/env";
import { themeVars } from "@/lib/theme-vars";
import { getSiteContent } from "@/services/content";
import "./globals.css";

const siteUrl = getSiteUrl();

export const metadata: Metadata = {
  metadataBase: new URL(siteUrl),
  title: {
    default: "Vagas Porto Franco Online — Empregos em Porto Franco e região",
    template: "%s | Vagas Porto Franco Online",
  },
  description: "Vagas de emprego de Porto Franco, Estreito, Imperatriz e região. Cadastre seu currículo e candidate-se em minutos.",
  applicationName: "Vagas Porto Franco Online",
  keywords: ["vagas Porto Franco", "emprego Porto Franco MA", "vagas Estreito", "vagas Imperatriz", "emprego região tocantina"],
  openGraph: {
    type: "website",
    locale: "pt_BR",
    siteName: "Vagas Porto Franco Online",
    title: "Vagas Porto Franco Online",
    description: "Portal de empregos de Porto Franco e região.",
    url: siteUrl,
  },
  robots: { index: true, follow: true },
  manifest: "/manifest.webmanifest",
  icons: {
    icon: [{ url: "/brand/icon-192.png", sizes: "192x192", type: "image/png" }],
    apple: [{ url: "/brand/icon-512.png", sizes: "512x512", type: "image/png" }],
  },
};

export const viewport: Viewport = {
  themeColor: "#0479a6",
  width: "device-width",
  initialScale: 1,
};

export default async function RootLayout({ children }: Readonly<{ children: ReactNode }>) {
  const content = await getSiteContent();
  return (
    <html lang="pt-BR" style={themeVars(content.theme)}>
      <body className="min-h-screen font-sans antialiased">
        <a
          href="#conteudo"
          className="sr-only focus:not-sr-only focus:fixed focus:left-4 focus:top-4 focus:z-50 focus:rounded-lg focus:bg-white focus:px-4 focus:py-2 focus:shadow"
        >
          Pular para o conteúdo
        </a>
        <Header />
        <main id="conteudo" className="mx-auto w-full max-w-6xl px-4 pb-16 pt-6 sm:pt-10">
          <PageTransition>{children}</PageTransition>
        </main>
        <Footer />
      </body>
    </html>
  );
}
