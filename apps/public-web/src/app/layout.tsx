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

export default function RootLayout({
  children,
}: Readonly<{ children: React.ReactNode }>) {
  return (
    <html
      lang="fr"
      className={`${geistSans.variable} ${geistMono.variable} h-full antialiased`}
      suppressHydrationWarning
    >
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
