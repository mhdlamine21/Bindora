import type { Metadata } from "next";
import { Geist, Geist_Mono } from "next/font/google";
import CookieBanner from "@/components/CookieBanner";
import HydrationMarker from "@/components/HydrationMarker";
import { ThemeProvider } from "@/lib/theme-context";
import { PublicHeader } from "@/components/PublicHeader";
import { PublicFooter } from "@/components/PublicFooter";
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
  title: { default: "Bindora", template: "%s - Bindora" },
  description: "Site public genere par Bindora CMS.",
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
  return (
    <html
      lang="fr"
      className={`${geistSans.variable} ${geistMono.variable} h-full antialiased`}
      suppressHydrationWarning
    >
      <head>
        <script dangerouslySetInnerHTML={{ __html: themeInitScript }} />
      </head>
      <body className="min-h-full flex flex-col bg-surface-warm text-ink">
        <HydrationMarker />
        <ThemeProvider>
          <PublicHeader />
          <div className="flex-1">
            {children}
          </div>
          <PublicFooter />
          <CookieBanner />
        </ThemeProvider>
      </body>
    </html>
  );
}
