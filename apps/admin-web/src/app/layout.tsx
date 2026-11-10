import type { Metadata } from "next";
import { Geist, Geist_Mono } from "next/font/google";
import HydrationMarker from "@/components/HydrationMarker";
import { ThemeProvider } from "@/lib/theme-context";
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
  title: "Bindora - Administration",
  description: "Back office Bindora CMS - Studio de gestion éditoriale multi-tenant",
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
      <body className="min-h-full flex flex-col">
        <HydrationMarker />
        <ThemeProvider>
          {children}
        </ThemeProvider>
      </body>
    </html>
  );
}
