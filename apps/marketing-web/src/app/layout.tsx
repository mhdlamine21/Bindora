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

const themeInitScript = `
(function() {
  try {
    var url = new URL(window.location.href);
    var urlParam = url.searchParams.get('theme');
    if (urlParam && (urlParam === 'light' || urlParam === 'dark' || urlParam === 'system')) {
      var isSub = window.location.hostname.endsWith('.bindora.test') || window.location.hostname.endsWith('.bindora.app') || window.location.hostname.endsWith('.bindora.com');
      var domain = isSub ? '; domain=.' + window.location.hostname.split('.').slice(-2).join('.') : '';
      document.cookie = 'bindora-theme=' + urlParam + '; path=/' + domain + '; max-age=31536000; SameSite=Lax';
      localStorage.setItem('bindora-theme', urlParam);
      url.searchParams.delete('theme');
      window.history.replaceState({}, '', url.pathname + (url.search ? url.search : '') + url.hash);
    }
    var match = document.cookie.match(/(?:^|;\\s*)bindora-theme=([^;]+)/);
    var cookieTheme = match ? match[1].trim() : null;
    var theme = cookieTheme || localStorage.getItem('bindora-theme');
    var isDark = theme === 'dark' || ((!theme || theme === 'system') && window.matchMedia('(prefers-color-scheme: dark)').matches);
    if (isDark) {
      document.documentElement.classList.add('dark');
    } else {
      document.documentElement.classList.remove('dark');
    }
  } catch (e) {}
})();
`;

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
      suppressHydrationWarning
    >
      <head>
        <script dangerouslySetInnerHTML={{ __html: themeInitScript }} />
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
