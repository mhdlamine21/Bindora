"use client";

import { useEffect, useRef, useState } from "react";
import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { Plus, ExternalLink, Search, ChevronRight, Building2 } from "lucide-react";
import { ThemeToggle } from "@/components/ui/ThemeToggle";
import { useAuth } from "@/lib/auth-context";
import { getPublicSiteUrl, organizationsApi } from "@/lib/api-client";

const breadcrumbTitles: Record<string, string> = {
  "/": "Vue d ensemble",
  "/contents": "Contenus & Articles",
  "/media": "Médiathèque S3",
  "/members": "Équipe & Rôles",
  "/privacy-center": "Centre RGPD & Droits",
  "/settings": "Paramètres du CMS",
  "/onboarding": "Création d Organisation",
};

export function AdminHeader() {
  const { user, refresh } = useAuth();
  const pathname = usePathname();
  const router = useRouter();
  const currentTitle = breadcrumbTitles[pathname] ?? "Espace Studio";
  const searchInputRef = useRef<HTMLInputElement>(null);
  const [searchQuery, setSearchQuery] = useState("");
  const [switchingOrg, setSwitchingOrg] = useState(false);

  useEffect(() => {
    function handleKeyDown(e: KeyboardEvent) {
      if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === "k") {
        e.preventDefault();
        searchInputRef.current?.focus();
      }
    }
    window.addEventListener("keydown", handleKeyDown);
    return () => window.removeEventListener("keydown", handleKeyDown);
  }, []);

  function handleCreateContentClick() {
    if (pathname === "/contents") {
      window.dispatchEvent(new CustomEvent("bindora:open-create-content"));
    } else {
      router.push("/contents?action=new");
    }
  }

  function handleSearchSubmit(e: React.FormEvent) {
    e.preventDefault();
    const trimmed = searchQuery.trim();
    if (!trimmed) {
      router.push("/contents");
      return;
    }
    router.push(`/contents?search=${encodeURIComponent(trimmed)}`);
  }

  async function handleSwitchOrganization(orgId: number) {
    if (!orgId || orgId === user?.active_organization?.id) return;
    try {
      setSwitchingOrg(true);
      await organizationsApi.switchTo(orgId);
      await refresh();
      window.location.reload();
    } finally {
      setSwitchingOrg(false);
    }
  }

  const activeOrg = user?.active_organization;
  const organizations = user?.organizations ?? [];
  const publicUrl = getPublicSiteUrl(activeOrg?.slug);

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

        <div className="hidden sm:flex items-center gap-1.5 rounded-lg border border-slate-200/90 dark:border-slate-800 bg-slate-50/80 dark:bg-slate-900/60 px-2.5 py-1 text-xs font-medium text-slate-700 dark:text-slate-300">
          <span className="h-1.5 w-1.5 rounded-full bg-emerald-500 shrink-0" />
          {organizations.length > 1 ? (
            <select
              aria-label="Changer d organisation active"
              disabled={switchingOrg}
              value={activeOrg?.id ?? ""}
              onChange={(e) => handleSwitchOrganization(Number(e.target.value))}
              className="bg-transparent text-xs font-medium text-slate-700 dark:text-slate-200 focus:outline-none cursor-pointer"
            >
              {organizations.map((org) => (
                <option key={org.id} value={org.id} className="bg-white dark:bg-slate-900 text-slate-900 dark:text-white">
                  {org.name}
                </option>
              ))}
            </select>
          ) : (
            <span className="truncate max-w-40">{activeOrg?.name ?? "Organisation active"}</span>
          )}
          <Link
            href="/onboarding"
            title="Créer une nouvelle organisation"
            className="ml-1 text-slate-400 hover:text-slate-700 dark:hover:text-white transition-colors"
          >
            <Building2 size={12} />
          </Link>
        </div>

        {/* Barre de recherche globale (WordPress / Shopify Polaris) */}
        <form onSubmit={handleSearchSubmit} className="relative">
          <Search
            size={14}
            className="pointer-events-none absolute left-3 top-1/2 -translate-y-1/2 text-slate-400 dark:text-slate-500"
          />
          <input
            ref={searchInputRef}
            type="search"
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            placeholder="Rechercher... (Ctrl+K)"
            aria-label="Rechercher un contenu"
            className="h-8.5 w-48 sm:w-64 rounded-lg border border-slate-200 bg-slate-50/70 pl-8 pr-3 text-xs text-slate-900 placeholder-slate-400 transition-all focus:border-slate-400 focus:bg-white focus:outline-none dark:border-slate-800 dark:bg-slate-950/60 dark:text-slate-100 dark:placeholder-slate-500 dark:focus:border-slate-600 dark:focus:bg-slate-950"
          />
        </form>
      </div>

      {/* 2. Actions rapides & Contrôles */}
      <div className="flex items-center gap-2.5">
        {/* Bouton "+ Créer un contenu" sobre et professionnel */}
        <button
          type="button"
          onClick={handleCreateContentClick}
          className="inline-flex items-center gap-1.5 rounded-lg bg-slate-900 px-3 py-1.5 text-xs font-semibold text-white shadow-2xs hover:bg-slate-800 transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-slate-900 dark:bg-white dark:text-slate-900 dark:hover:bg-slate-100 cursor-pointer"
        >
          <Plus size={13} />
          <span>Créer un contenu</span>
        </button>

        {/* Voir le site public */}
        <a
          href={publicUrl}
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
        <Link href="/settings" title="Paramètres du compte" className="ml-1 flex items-center gap-2">
          <div className="flex h-8 w-8 items-center justify-center rounded-lg bg-slate-100 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 text-xs font-bold text-slate-800 dark:text-slate-200 hover:border-slate-400 transition-colors">
            {user?.name ? user.name[0].toUpperCase() : "U"}
          </div>
        </Link>
      </div>
    </header>
  );
}
