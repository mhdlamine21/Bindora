"use client";

import { useEffect, useRef, useState } from "react";
import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import {
  Plus,
  ExternalLink,
  Search,
  ChevronRight,
  ChevronDown,
  Building2,
  Menu,
  Settings,
  ShieldCheck,
  LogOut,
  Sun,
  Moon,
} from "lucide-react";
import { useAuth } from "@/lib/auth-context";
import { useTheme } from "@/lib/theme-context";
import { authApi, getPublicSiteUrl, organizationsApi } from "@/lib/api-client";

const breadcrumbTitles: Record<string, string> = {
  "/": "Vue d ensemble",
  "/contents": "Contenus & Articles",
  "/media": "Médiathèque S3",
  "/members": "Équipe & Rôles",
  "/privacy-center": "Centre RGPD & Droits",
  "/settings": "Paramètres du CMS",
  "/onboarding": "Création d Organisation",
};

interface AdminHeaderProps {
  onOpenSidebar?: () => void;
}

export function AdminHeader({ onOpenSidebar }: AdminHeaderProps) {
  const { user, refresh } = useAuth();
  const { resolvedTheme, toggleTheme } = useTheme();
  const pathname = usePathname();
  const router = useRouter();
  const currentTitle = breadcrumbTitles[pathname] ?? "Espace Studio";

  const searchInputRef = useRef<HTMLInputElement>(null);
  const dropdownRef = useRef<HTMLDivElement>(null);

  const [searchQuery, setSearchQuery] = useState("");
  const [switchingOrg, setSwitchingOrg] = useState(false);
  const [userDropdownOpen, setUserDropdownOpen] = useState(false);

  // Raccourci clavier Ctrl+K / Cmd+K
  useEffect(() => {
    function handleKeyDown(e: KeyboardEvent) {
      if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === "k") {
        e.preventDefault();
        searchInputRef.current?.focus();
      }
      if (e.key === "Escape") {
        setUserDropdownOpen(false);
      }
    }
    window.addEventListener("keydown", handleKeyDown);
    return () => window.removeEventListener("keydown", handleKeyDown);
  }, []);

  // Fermeture du dropdown au clic en dehors
  useEffect(() => {
    function handleClickOutside(event: MouseEvent) {
      if (dropdownRef.current && !dropdownRef.current.contains(event.target as Node)) {
        setUserDropdownOpen(false);
      }
    }
    if (userDropdownOpen) {
      document.addEventListener("mousedown", handleClickOutside);
    }
    return () => document.removeEventListener("mousedown", handleClickOutside);
  }, [userDropdownOpen]);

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

  async function handleLogout() {
    setUserDropdownOpen(false);
    await authApi.logout();
    await refresh();
    router.push("/login");
  }

  const activeOrg = user?.active_organization;
  const organizations = user?.organizations ?? [];
  const publicUrl = getPublicSiteUrl(activeOrg?.slug, "", resolvedTheme);
  const userInitial = user?.name ? user.name[0].toUpperCase() : "U";

  return (
    <header className="sticky top-0 z-20 flex h-16 w-full items-center justify-between border-b border-slate-200/80 bg-white/90 px-4 sm:px-6 backdrop-blur-md transition-colors dark:border-slate-800/80 dark:bg-slate-900/90">
      {/* 1. Burger menu mobile & Fil d'Ariane & Contexte Organisation */}
      <div className="flex items-center gap-3">
        {/* Bouton burger visible uniquement sur mobile (< md) */}
        <button
          type="button"
          onClick={onOpenSidebar}
          aria-label="Ouvrir le menu de navigation"
          className="md:hidden rounded-lg p-1.5 text-slate-600 hover:bg-slate-100 dark:text-slate-300 dark:hover:bg-slate-800 transition-colors cursor-pointer"
        >
          <Menu size={20} />
        </button>

        {/* Fil d'Ariane (Breadcrumb) */}
        <nav
          aria-label="Fil d Ariane"
          className="hidden lg:flex items-center gap-1.5 text-xs text-slate-400 dark:text-slate-500"
        >
          <Link href="/" className="hover:text-slate-700 dark:hover:text-slate-200 transition-colors">
            Bindora
          </Link>
          <ChevronRight size={12} />
          <span className="font-semibold text-slate-800 dark:text-slate-200">
            {currentTitle}
          </span>
        </nav>

        {/* Sélecteur / Badge Organisation */}
        <div className="hidden sm:flex items-center gap-1.5 rounded-lg border border-slate-200/90 dark:border-slate-800 bg-slate-50/80 dark:bg-slate-950/60 px-2.5 py-1 text-xs font-medium text-slate-700 dark:text-slate-300">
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

        {/* Barre de recherche globale (Ctrl+K) */}
        <form onSubmit={handleSearchSubmit} className="relative hidden xs:block">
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
            className="h-8.5 w-36 sm:w-56 md:w-64 rounded-lg border border-slate-200 bg-slate-50/70 pl-8 pr-3 text-xs text-slate-900 placeholder-slate-400 transition-all focus:border-slate-400 focus:bg-white focus:outline-none dark:border-slate-800 dark:bg-slate-950/60 dark:text-slate-100 dark:placeholder-slate-500 dark:focus:border-slate-600 dark:focus:bg-slate-950"
          />
        </form>
      </div>

      {/* 2. Actions rapides & Menu Utilisateur dépliable */}
      <div className="flex items-center gap-2 sm:gap-2.5">
        {/* Bouton "+ Créer un contenu" */}
        <button
          type="button"
          onClick={handleCreateContentClick}
          className="inline-flex items-center gap-1.5 rounded-lg bg-slate-900 px-3 py-1.5 text-xs font-semibold text-white shadow-2xs hover:bg-slate-800 transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-slate-900 dark:bg-white dark:text-slate-900 dark:hover:bg-slate-100 cursor-pointer"
        >
          <Plus size={13} />
          <span className="hidden sm:inline">Créer un contenu</span>
        </button>

        {/* Voir le portail public */}
        <a
          href={publicUrl}
          target="_blank"
          rel="noreferrer"
          className="hidden md:inline-flex items-center gap-1.5 rounded-lg border border-slate-200 bg-white px-2.5 py-1.5 text-xs font-medium text-slate-700 hover:bg-slate-50 hover:text-slate-900 transition-colors dark:border-slate-800 dark:bg-slate-900 dark:text-slate-300 dark:hover:bg-slate-800 dark:hover:text-white"
          title="Prévisualiser le portail public de l organisation"
        >
          <ExternalLink size={13} className="text-slate-400 dark:text-slate-500" />
          <span>Portail public</span>
        </a>

        {/* Séparateur discret */}
        <div className="h-4 w-px bg-slate-200 dark:bg-slate-800 mx-1 hidden sm:block" />

        {/* 3. Bouton déroulant Utilisateur complet (Profil, Paramètres, Thème, Déconnexion) */}
        <div className="relative" ref={dropdownRef}>
          <button
            type="button"
            onClick={() => setUserDropdownOpen((open) => !open)}
            aria-expanded={userDropdownOpen}
            aria-haspopup="true"
            className="flex items-center gap-2 rounded-xl p-1 sm:px-2 sm:py-1.5 text-slate-700 hover:bg-slate-100 dark:text-slate-200 dark:hover:bg-slate-800 transition-colors cursor-pointer border border-transparent hover:border-slate-200 dark:hover:border-slate-700"
          >
            <div className="flex h-8 w-8 items-center justify-center rounded-lg bg-slate-900 text-white dark:bg-slate-100 dark:text-slate-900 text-xs font-bold shadow-2xs">
              {userInitial}
            </div>
            <div className="hidden sm:flex flex-col text-left leading-tight">
              <span className="text-xs font-semibold text-slate-900 dark:text-white truncate max-w-28">
                {user?.name ?? "Utilisateur"}
              </span>
              <span className="text-[10px] text-slate-500 dark:text-slate-400 capitalize truncate max-w-28">
                {activeOrg?.role ? activeOrg.role.replace("_", " ") : "Studio"}
              </span>
            </div>
            <ChevronDown size={14} className="text-slate-400 dark:text-slate-500 hidden sm:block" />
          </button>

          {/* Menu déroulant (Dropdown) */}
          {userDropdownOpen && (
            <div
              role="menu"
              aria-orientation="vertical"
              className="absolute right-0 mt-2 w-64 rounded-2xl border border-slate-200 bg-white p-2 shadow-xl dark:border-slate-800 dark:bg-slate-900 z-50 animate-in fade-in zoom-in-95 duration-100"
            >
              {/* En-tête profil */}
              <div className="px-3 py-2.5 border-b border-slate-100 dark:border-slate-800 mb-1">
                <p className="text-xs font-bold text-slate-900 dark:text-white truncate">
                  {user?.name ?? "Utilisateur"}
                </p>
                <p className="text-[11px] text-slate-500 dark:text-slate-400 truncate mt-0.5">
                  {user?.email ?? "compte@bindora.app"}
                </p>
                <div className="mt-2 inline-flex items-center gap-1.5 rounded-md bg-slate-100 dark:bg-slate-800 px-2 py-0.5 text-[10px] font-semibold text-slate-700 dark:text-slate-300">
                  <span className="h-1.5 w-1.5 rounded-full bg-emerald-500" />
                  <span className="truncate">{activeOrg?.name ?? "Organisation active"}</span>
                </div>
              </div>

              {/* Raccourcis de navigation */}
              <div className="space-y-0.5">
                <Link
                  href="/settings"
                  role="menuitem"
                  onClick={() => setUserDropdownOpen(false)}
                  className="flex items-center gap-2.5 rounded-xl px-3 py-2 text-xs font-medium text-slate-700 hover:bg-slate-100 hover:text-slate-900 dark:text-slate-300 dark:hover:bg-slate-800 dark:hover:text-white transition-colors"
                >
                  <Settings size={15} className="text-slate-400" />
                  <span>Paramètres du CMS</span>
                </Link>

                <Link
                  href="/privacy-center"
                  role="menuitem"
                  onClick={() => setUserDropdownOpen(false)}
                  className="flex items-center gap-2.5 rounded-xl px-3 py-2 text-xs font-medium text-slate-700 hover:bg-slate-100 hover:text-slate-900 dark:text-slate-300 dark:hover:bg-slate-800 dark:hover:text-white transition-colors"
                >
                  <ShieldCheck size={15} className="text-slate-400" />
                  <span>Centre RGPD & Droits</span>
                </Link>

                <a
                  href={publicUrl}
                  target="_blank"
                  rel="noreferrer"
                  role="menuitem"
                  onClick={() => setUserDropdownOpen(false)}
                  className="md:hidden flex items-center justify-between rounded-xl px-3 py-2 text-xs font-medium text-slate-700 hover:bg-slate-100 hover:text-slate-900 dark:text-slate-300 dark:hover:bg-slate-800 dark:hover:text-white transition-colors"
                >
                  <span className="flex items-center gap-2.5">
                    <ExternalLink size={15} className="text-slate-400" />
                    <span>Portail public</span>
                  </span>
                  <span className="text-[10px] text-slate-400">↗</span>
                </a>
              </div>

              {/* Changement de mode sombre / clair direct */}
              <div className="my-1.5 border-t border-slate-100 dark:border-slate-800 pt-1.5 px-3 py-1 flex items-center justify-between">
                <span className="text-xs font-medium text-slate-600 dark:text-slate-400 flex items-center gap-2">
                  {resolvedTheme === "dark" ? <Moon size={14} /> : <Sun size={14} />}
                  <span>Mode {resolvedTheme === "dark" ? "Sombre" : "Clair"}</span>
                </span>
                <button
                  type="button"
                  onClick={toggleTheme}
                  aria-label="Basculer entre le mode clair et sombre"
                  className="rounded-lg border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 px-2 py-1 text-[11px] font-semibold text-slate-700 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-slate-700 cursor-pointer"
                >
                  Basculer
                </button>
              </div>

              {/* Déconnexion */}
              <div className="border-t border-slate-100 dark:border-slate-800 pt-1 mt-1">
                <button
                  type="button"
                  onClick={handleLogout}
                  role="menuitem"
                  className="w-full flex items-center gap-2.5 rounded-xl px-3 py-2 text-xs font-semibold text-rose-600 hover:bg-rose-50 dark:text-rose-400 dark:hover:bg-rose-950/40 transition-colors cursor-pointer"
                >
                  <LogOut size={15} />
                  <span>Se déconnecter</span>
                </button>
              </div>
            </div>
          )}
        </div>
      </div>
    </header>
  );
}
