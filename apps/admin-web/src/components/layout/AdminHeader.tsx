"use client";

import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { Plus, ExternalLink, Search, ChevronRight } from "lucide-react";
import { ThemeToggle } from "@/components/ui/ThemeToggle";
import { useAuth } from "@/lib/auth-context";

const breadcrumbTitles: Record<string, string> = {
  "/": "Tableau de bord",
  "/contents": "Contenus & Articles",
  "/media": "Médiathèque S3",
  "/members": "Équipe & Rôles",
  "/privacy-center": "Centre RGPD & Droits",
  "/settings": "Paramètres du CMS",
  "/onboarding": "Création d Organisation",
};

export function AdminHeader() {
  const { user } = useAuth();
  const pathname = usePathname();
  const router = useRouter();
  const currentTitle = breadcrumbTitles[pathname] ?? "Espace Studio";

  function handleCreateContentClick() {
    if (pathname === "/contents") {
      window.dispatchEvent(new CustomEvent("bindora:open-create-content"));
    } else {
      router.push("/contents?action=new");
    }
  }

  return (
    <header className="sticky top-0 z-10 flex h-16 w-full items-center justify-between border-b border-slate-200/80 bg-white/80 px-6 backdrop-blur-md transition-colors dark:border-slate-800/80 dark:bg-slate-900/80">
      {/* 1. Fil d'Ariane & Contexte Organisation style Shopify */}
      <div className="flex items-center gap-4">
        {/* Fil d'Ariane (Breadcrumb) */}
        <nav aria-label="Fil d Ariane" className="hidden lg:flex items-center gap-1.5 text-xs text-slate-400 dark:text-slate-500">
          <Link href="/" className="hover:text-slate-700 dark:hover:text-slate-200 transition-colors">
            Bindora
          </Link>
          <ChevronRight size={12} />
          <span className="font-semibold text-slate-800 dark:text-slate-200">
            {currentTitle}
          </span>
        </nav>

        <div className="hidden sm:flex items-center gap-2 rounded-full border border-emerald-500/30 bg-emerald-50 px-2.5 py-1 text-xs font-semibold text-emerald-700 dark:border-emerald-500/20 dark:bg-emerald-950/40 dark:text-emerald-400">
          <span className="relative flex h-2 w-2">
            <span className="absolute inline-flex h-full w-full animate-ping rounded-full bg-emerald-400 opacity-75"></span>
            <span className="relative inline-flex h-2 w-2 rounded-full bg-emerald-500"></span>
          </span>
          <span>Tenant actif</span>
        </div>

        {/* Barre de recherche globale (WordPress / Shopify Polaris) */}
        <div className="relative">
          <Search
            size={14}
            className="pointer-events-none absolute left-3 top-1/2 -translate-y-1/2 text-slate-400 dark:text-slate-500"
          />
          <input
            type="search"
            placeholder="Rechercher des articles, médias... (Ctrl+K)"
            className="h-9 w-52 sm:w-72 rounded-lg border border-slate-200 bg-slate-50/70 pl-8 pr-4 text-xs text-slate-900 placeholder-slate-400 transition-all focus:border-indigo-500 focus:bg-white focus:outline-none focus:ring-2 focus:ring-indigo-500/20 dark:border-slate-800 dark:bg-slate-950/60 dark:text-slate-100 dark:placeholder-slate-500 dark:focus:border-indigo-400 dark:focus:bg-slate-950"
          />
        </div>
      </div>

      {/* 2. Actions rapides & Contrôles */}
      <div className="flex items-center gap-2.5">
        {/* Bouton "+ Créer un contenu" style WordPress Admin bar */}
        <button
          type="button"
          onClick={handleCreateContentClick}
          className="inline-flex items-center gap-1.5 rounded-lg bg-indigo-600 px-3 py-1.5 text-xs font-semibold text-white shadow-xs hover:bg-indigo-700 transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-indigo-600 dark:bg-indigo-500 dark:hover:bg-indigo-600 cursor-pointer"
        >
          <Plus size={14} />
          <span>Créer un contenu</span>
        </button>

        {/* Voir le site public */}
        <a
          href="http://localhost:3001"
          target="_blank"
          rel="noreferrer"
          className="hidden sm:inline-flex items-center gap-1.5 rounded-lg border border-slate-200 bg-white px-2.5 py-1.5 text-xs font-medium text-slate-700 hover:bg-slate-50 hover:text-slate-900 transition-colors dark:border-slate-800 dark:bg-slate-900 dark:text-slate-300 dark:hover:bg-slate-800 dark:hover:text-white"
          title="Prévisualiser le portail public de l organisation"
        >
          <ExternalLink size={13} className="text-slate-400 dark:text-slate-500" />
          <span>Portail public</span>
        </a>

        {/* Séparateur discret */}
        <div className="h-4 w-px bg-slate-200 dark:bg-slate-800 mx-1" />

        {/* Bouton de bascule de mode sombre / clair */}
        <ThemeToggle />

        {/* Info rapide utilisateur */}
        <div className="ml-1 flex items-center gap-2">
          <div className="flex h-8 w-8 items-center justify-center rounded-lg bg-gradient-to-tr from-indigo-600 to-indigo-400 text-xs font-bold text-white shadow-2xs">
            {user?.name ? user.name[0].toUpperCase() : "U"}
          </div>
        </div>
      </div>
    </header>
  );
}
