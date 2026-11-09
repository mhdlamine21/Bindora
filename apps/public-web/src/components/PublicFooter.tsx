import Link from "next/link";
import { ThemeToggle } from "./ThemeToggle";

export function PublicFooter() {
  return (
    <footer className="mt-auto border-t border-slate-200 dark:border-slate-800 bg-white/50 dark:bg-slate-950/50 py-8">
      <div className="mx-auto flex max-w-4xl flex-col items-center justify-between gap-4 px-4 text-xs text-slate-500 dark:text-slate-400 sm:flex-row sm:px-6">
        <p>
          Propulsé par{" "}
          <span className="font-semibold text-slate-700 dark:text-slate-200">
            Bindora CMS
          </span>{" "}
          - Studio éditorial multi-tenant.
        </p>

        <div className="flex flex-wrap items-center gap-4">
          <Link
            href="/legal-notice"
            className="hover:text-slate-800 dark:hover:text-slate-200 underline"
          >
            Mentions légales
          </Link>
          <Link
            href="/terms"
            className="hover:text-slate-800 dark:hover:text-slate-200 underline"
          >
            CGU
          </Link>
          <Link
            href="/cookies"
            className="hover:text-slate-800 dark:hover:text-slate-200 underline"
          >
            Politique cookies
          </Link>
          <Link
            href="/cookie-preferences"
            className="hover:text-slate-800 dark:hover:text-slate-200 underline"
          >
            Gestion des cookies
          </Link>
          <Link
            href="/privacy"
            className="hover:text-slate-800 dark:hover:text-slate-200 underline"
          >
            Confidentialité
          </Link>
          <Link
            href="/privacy-request"
            className="hover:text-slate-800 dark:hover:text-slate-200 underline"
          >
            Demande RGPD
          </Link>
          <ThemeToggle />
        </div>
      </div>
    </footer>
  );
}
