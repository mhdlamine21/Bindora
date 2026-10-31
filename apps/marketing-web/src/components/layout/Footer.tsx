"use client";

import { useState } from "react";
import Link from "next/link";
import { footerColumns } from "@/content/navigation";
import { SITE_TAGLINE_FR } from "@/lib/constants";
import { CookiePreferencesModal } from "@/components/cookies/CookiePreferencesModal";
import { BindoraLogo } from "@/components/ui/BindoraLogo";
import { ThemeToggle } from "@/components/ui/ThemeToggle";

export function Footer() {
  const [cookieModalOpen, setCookieModalOpen] = useState(false);
  return (
    <footer className="border-t border-border bg-surface-light">
      <div className="mx-auto max-w-6xl px-4 py-12 sm:px-6">
        <div className="grid grid-cols-2 gap-8 sm:grid-cols-3 lg:grid-cols-5">
          <div className="col-span-2 sm:col-span-3 lg:col-span-1">
            <BindoraLogo size="sm" />
            <p className="mt-2 max-w-xs text-xs text-text-muted">{SITE_TAGLINE_FR}</p>
          </div>

          {footerColumns.map((column) => (
            <div key={column.title}>
              <h3 className="text-sm font-medium text-ink">{column.title}</h3>
              <ul className="mt-3 flex flex-col gap-2">
                {column.links.map((link) => (
                  <li key={link.href}>
                    <Link
                      href={link.href}
                      className="text-sm text-text-muted hover:text-ink"
                    >
                      {link.label}
                    </Link>
                  </li>
                ))}
              </ul>
            </div>
          ))}
        </div>

        <div className="mt-10 flex flex-col gap-4 border-t border-border pt-6 sm:flex-row sm:items-center sm:justify-between">
          <p className="text-xs text-text-muted">
            © {new Date().getFullYear()} Bindora. Concu au Senegal.
          </p>

          <div className="flex flex-wrap items-center gap-4 text-xs text-text-muted">
            <button
              type="button"
              onClick={() => setCookieModalOpen(true)}
              className="hover:text-ink cursor-pointer"
            >
              Preferences cookies
            </button>
            <Link href="/status" className="hover:text-ink">
              Statut du service
            </Link>
            <Link href="/cookies" className="hover:text-ink">
              Politique Cookies
            </Link>
            <span className="text-text-muted">Conformité RGPD & Normes Web</span>
            <ThemeToggle />
          </div>
        </div>
      </div>

      <CookiePreferencesModal
        isOpen={cookieModalOpen}
        onClose={() => setCookieModalOpen(false)}
        onSaved={() => setCookieModalOpen(false)}
      />
    </footer>
  );
}
