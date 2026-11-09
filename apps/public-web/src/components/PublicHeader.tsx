import { Globe } from "lucide-react";
import Link from "next/link";
import { ThemeToggle } from "./ThemeToggle";
import { publicApi } from "@/lib/api-client";

export async function PublicHeader() {
  const orgRes = await publicApi.getOrganization();
  const orgName = orgRes?.data?.name ?? "Portail Public";

  return (
    <header className="sticky top-0 z-40 border-b border-slate-200 dark:border-slate-800 bg-white/80 dark:bg-slate-950/80 backdrop-blur-md">
      <div className="mx-auto flex max-w-4xl items-center justify-between px-4 py-3 sm:px-6">
        <Link
          href="/"
          className="flex items-center gap-2.5 font-bold text-base text-slate-900 dark:text-white transition-opacity hover:opacity-85"
        >
          <div className="flex h-8 w-8 items-center justify-center rounded-lg bg-indigo-800 dark:bg-indigo-600 text-white shadow-xs">
            <Globe size={18} />
          </div>
          <span>{orgName}</span>
        </Link>

        <div className="flex items-center gap-3 sm:gap-5">
          <nav
            aria-label="Navigation portail"
            className="flex items-center gap-4 text-xs font-medium"
          >
            <Link
              href="/"
              className="text-slate-600 dark:text-slate-300 hover:text-indigo-600 dark:hover:text-indigo-400 transition-colors"
            >
              Actualités
            </Link>
            <Link
              href="/cookie-preferences"
              className="text-slate-600 dark:text-slate-300 hover:text-indigo-600 dark:hover:text-indigo-400 transition-colors"
            >
              Cookies
            </Link>
            <Link
              href="/privacy-request"
              className="text-slate-600 dark:text-slate-300 hover:text-indigo-600 dark:hover:text-indigo-400 transition-colors"
            >
              RGPD
            </Link>
          </nav>

          <div
            className="h-4 w-px bg-slate-200 dark:bg-slate-800"
            aria-hidden="true"
          />

          <ThemeToggle />
        </div>
      </div>
    </header>
  );
}
