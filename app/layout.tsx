import type { Metadata, Viewport } from "next";
import type { ReactNode } from "react";
import { ContentProvider } from "@/components/ContentProvider";
import { Footer } from "@/components/Footer";
import { Header } from "@/components/Header";
import { PageTransition } from "@/components/PageTransition";
import { getSiteUrl } from "@/lib/env";
import { DEFAULT_SITE_CONTENT } from "@/lib/site-content";
import { themeVars } from "@/lib/theme-vars";
import "./globals.css";
import { assetUrl } from "@/lib/base-path";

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
    images: [{ url: assetUrl("/brand/og-image.png"), width: 1200, height: 630, alt: "Logo Porto Franco Online" }],
  },
  twitter: {
    card: "summary_large_image",
    title: "Vagas Porto Franco Online",
    description: "Portal de empregos de Porto Franco e região.",
    images: [assetUrl("/brand/og-image.png")],
  },
  robots: { index: true, follow: true },
  manifest: assetUrl("/manifest.webmanifest"),
  icons: {
    icon: [{ url: assetUrl("/brand/icon-192.png"), sizes: "192x192", type: "image/png" }],
    apple: [{ url: assetUrl("/brand/icon-512.png"), sizes: "512x512", type: "image/png" }],
  },
};

export const viewport: Viewport = {
  themeColor: "#0479a6",
  width: "device-width",
  initialScale: 1,
};

export default function RootLayout({ children }: Readonly<{ children: ReactNode }>) {
  return (
    <html lang="pt-BR" style={themeVars(DEFAULT_SITE_CONTENT.theme)}>
      <head>
        <link rel="preconnect" href="https://fonts.googleapis.com" />
        <link rel="preconnect" href="https://fonts.gstatic.com" crossOrigin="anonymous" />
        <link
          rel="stylesheet"
          href="https://fonts.googleapis.com/css2?family=Inter+Tight:wght@500;700;800&family=Manrope:wght@400;600;700;800&display=swap"
        />
      </head>
      <body className="min-h-screen font-sans antialiased">
        <a
          href="#conteudo"
          className="sr-only focus:not-sr-only focus:fixed focus:left-4 focus:top-4 focus:z-50 focus:rounded-lg focus:bg-white focus:px-4 focus:py-2 focus:shadow"
        >
          Pular para o conteúdo
        </a>
        <ContentProvider>
          <Header />
          <main id="conteudo" className="mx-auto w-full max-w-6xl px-4 pb-16 pt-6 sm:pt-10">
            <PageTransition>{children}</PageTransition>
          </main>
          <Footer />
        </ContentProvider>
      </body>
    </html>
  );
}
