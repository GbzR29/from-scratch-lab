// ── The document around every page ──────────────────────────────────────────
// <html>, fonts and providers, shared by the two root layouts: app/(en)/layout.tsx
// and app/pt/layout.tsx. There are two so that the server HTML of a /pt page already
// says lang="pt-BR"; the cost is a full page load when moving between the languages.

import type { Metadata } from "next";
import { DM_Mono, DM_Sans, Fraunces } from "next/font/google";
import { Analytics } from "@vercel/analytics/next";
import { ThemeProvider } from "@/components/providers/ThemeProvider";
import { LanguageProvider } from "@/components/providers/LanguageProvider";
import { SITE_URL, type UrlLang } from "@/lib/tracks/urls";
import { SITE_NAME } from "@/lib/tracks/seo";
import { SEO_COPY } from "@/lib/tracks/seoText";
import "@/app/globals.css";

// One family for everything, its mono for code and numbers, and an italic serif
// for a single word: the one in the home page title (src/styles/home.css).
const dmSans = DM_Sans({
  subsets: ["latin"],
  variable: "--font-dm-sans",
});

const dmMono = DM_Mono({
  subsets: ["latin"],
  weight: ["400", "500"],
  variable: "--font-dm-mono",
});

const fraunces = Fraunces({
  subsets: ["latin"],
  weight: "400",
  style: "italic",
  variable: "--font-fraunces",
});


export const rootMetadata = (lang: UrlLang): Metadata => ({
  // Relative canonical / Open Graph URLs resolve against the public domain
  metadataBase: new URL(SITE_URL),
  // Fallbacks; every page sets its own (src/lib/tracks/seo.ts)
  title: SITE_NAME,
  description: SEO_COPY[lang].learnDesc,
  applicationName: SITE_NAME,
});


export function RootShell({ lang, builtInEnglish, children }: Readonly<{ lang: UrlLang; builtInEnglish?: boolean; children: React.ReactNode }>) {

  return (
    <html lang={lang === "pt" ? "pt-BR" : "en"}>
      <body className={`${dmSans.variable} ${dmMono.variable} ${fraunces.variable} antialiased`}>

        <LanguageProvider builtInEnglish={builtInEnglish}>
          <ThemeProvider>
            {children}
          </ThemeProvider>
        </LanguageProvider>

        <Analytics />

      </body>
    </html>
  );
}
