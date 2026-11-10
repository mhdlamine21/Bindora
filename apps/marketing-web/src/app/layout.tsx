import type { Metadata } from "next";
import { Geist, Geist_Mono } from "next/font/google";
import { Navbar } from "@/components/layout/Navbar";
import { Footer } from "@/components/layout/Footer";
import { CookieBanner } from "@/components/cookies/CookieBanner";
import { StickyMobileCTA } from "@/components/layout/StickyMobileCTA";
import { ThemeProvider } from "@/lib/theme-context";
import { SITE_NAME, SITE_TAGLINE_FR, SITE_URL } from "@/lib/constants";
import "./globals.css";

const geistSans = Geist({
  variable: "--font-geist-sans",
  subsets: ["latin"],
});

const geistMono = Geist_Mono({
  variable: "--font-geist-mono",
  subsets: ["latin"],
});

export const metadata: Metadata = {
  metadataBase: new URL(SITE_URL),
  title: { default: SITE_NAME, template: `%s - ${SITE_NAME}` },
  description: SITE_TAGLINE_FR,
  openGraph: {
    type: "website",
    locale: "fr_FR",
    siteName: SITE_NAME,
    title: SITE_NAME,
    description: SITE_TAGLINE_FR,
    // pas d image open graph pour le moment, le logo sera integre plus
    // tard et og-image.png sera genere a ce moment la, voir le checklist
    // de captures d ecran pour le rappel
  },
  twitter: {
    card: "summary",
    title: SITE_NAME,
    description: SITE_TAGLINE_FR,
  },
  icons: {
    icon: [
      { url: "/bindora-favicon.svg", type: "image/svg+xml" },
      { url: "/favicon.svg", type: "image/svg+xml" },
      { url: "/bindora-icon.svg", type: "image/svg+xml" },
    ],
    apple: "/bindora-icon.svg",
  },
};

export default function RootLayout({
  children,
}: Readonly<{ children: React.ReactNode }>) {
  const jsonLd = {
    "@context": "https://schema.org",
    "@graph": [
      {
        "@type": "SoftwareApplication",
        name: "Bindora CMS",
        applicationCategory: "BusinessApplication",
        operatingSystem: "Web",
        description: SITE_TAGLINE_FR,
        url: SITE_URL,
        offers: {
          "@type": "Offer",
          price: "0",
          priceCurrency: "XOF",
        },
      },
      {
        "@type": "Organization",
        name: "Bindora",
        url: SITE_URL,
        logo: `${SITE_URL}/icon.svg`,
        sameAs: ["https://github.com/bindora"],
      },
    ],
  };

  return (
    <html
      lang="fr"
      className={`${geistSans.variable} ${geistMono.variable} h-full antialiased`}
    >
      <head>
        <script
          type="application/ld+json"
          dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd) }}
        />
      </head>
      <body className="flex min-h-full flex-col bg-surface-warm text-ink">
        <ThemeProvider>
          {/* lien d evitement, premier element atteignable au clavier */}
          <a
            href="#main-content"
            className="sr-only focus:not-sr-only focus:absolute focus:left-4 focus:top-4 focus:z-50 focus:rounded-md focus:bg-indigo focus:px-4 focus:py-2 focus:text-sm focus:text-white"
          >
            Aller au contenu principal
          </a>
          <Navbar />
          <main id="main-content" className="flex-1">
            {children}
          </main>
          <Footer />
          <CookieBanner />
          <StickyMobileCTA />
        </ThemeProvider>
      </body>
    </html>
  );
}
