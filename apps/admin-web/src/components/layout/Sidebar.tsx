"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import {
  LayoutDashboard,
  FileText,
  Image as ImageIcon,
  Users,
  ShieldCheck,
  Settings,
  ExternalLink,
  HardDrive,
  X,
} from "lucide-react";
import { cn } from "@/lib/utils";
import { useAuth } from "@/lib/auth-context";
import { useTheme } from "@/lib/theme-context";
import { getPublicSiteUrl } from "@/lib/api-client";
import { BindoraLogo } from "@/components/ui/BindoraLogo";

const editorialNav = [
  { label: "Vue d ensemble", href: "/", icon: LayoutDashboard, exact: true },
  { label: "Contenus & Articles", href: "/contents", icon: FileText },
  { label: "Médiathèque S3", href: "/media", icon: ImageIcon },
];

const adminNav = [
  { label: "Équipe & Rôles", href: "/members", icon: Users },
  { label: "Centre RGPD & Droits", href: "/privacy-center", icon: ShieldCheck },
  { label: "Paramètres du CMS", href: "/settings", icon: Settings },
];

interface SidebarProps {
  isOpen?: boolean;
  onClose?: () => void;
}

export function Sidebar({ isOpen = false, onClose }: SidebarProps) {
  const pathname = usePathname();
  const { user } = useAuth();
  const { resolvedTheme } = useTheme();

  const publicUrl = getPublicSiteUrl(user?.active_organization?.slug, "", resolvedTheme);
  const usedBytes = user?.storage_used_bytes ?? 0;
  const maxBytes = 1024 * 1024 * 1024; // 1 Go
  const usedPercent = Math.min(100, Math.round((usedBytes / maxBytes) * 100));
  const usedFormatted =
    usedBytes >= 1024 * 1024
      ? `${(usedBytes / (1024 * 1024)).toFixed(1)} Mo`
      : `${Math.round(usedBytes / 1024)} Ko`;

  function isItemActive(item: { href: string; exact?: boolean }) {
    if (item.exact) {
      return pathname === item.href;
    }
    return pathname.startsWith(item.href);
  }

  return (
    <>
      {/* Volet sombre en arrière-plan sur mobile quand le menu est ouvert */}
      {isOpen && (
        <div
          role="button"
          tabIndex={0}
          aria-label="Fermer le menu latéral"
          onClick={onClose}
          onKeyDown={(e) => {
            if (e.key === "Escape" || e.key === "Enter") onClose?.();
          }}
          className="fixed inset-0 z-40 bg-slate-900/60 backdrop-blur-xs md:hidden cursor-pointer"
        />
      )}

      <aside
        style={{ width: "var(--sidebar-width)" }}
        className={cn(
          "fixed inset-y-0 left-0 z-50 flex flex-col bg-white dark:bg-slate-950 border-r border-slate-200 dark:border-slate-800/80 transition-transform duration-200 ease-in-out md:translate-x-0 md:z-20",
          isOpen ? "translate-x-0 shadow-2xl" : "-translate-x-full"
        )}
      >
        {/* 1. Logo officiel Bindora & bouton fermeture mobile */}
        <div className="px-5 py-5 border-b border-slate-200 dark:border-slate-800/60 flex items-center justify-between">
          <Link
            href="/"
            onClick={onClose}
            className="block focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-indigo-500 rounded-lg"
          >
            <BindoraLogo size="md" />
          </Link>

          {/* Bouton fermeture sur petit écran */}
          <button
            type="button"
            onClick={onClose}
            aria-label="Fermer le menu"
            className="md:hidden rounded-lg p-1 text-slate-500 hover:bg-slate-100 hover:text-slate-800 dark:text-slate-400 dark:hover:bg-slate-800 dark:hover:text-white transition-colors cursor-pointer"
          >
            <X size={18} />
          </button>
        </div>

        {/* Bouton rapide "Portail public" inspiré de WordPress Admin Bar */}
        <div className="px-4 pt-3.5 pb-1">
          <a
            href={publicUrl}
            target="_blank"
            rel="noreferrer"
            className="flex items-center justify-between rounded-lg bg-slate-100 dark:bg-slate-900/90 px-3 py-1.5 text-xs text-slate-700 dark:text-slate-300 hover:bg-slate-200 dark:hover:bg-slate-800 hover:text-slate-900 dark:hover:text-white border border-slate-200 dark:border-slate-800 transition-all group"
          >
            <span className="truncate text-[11px] font-medium">Voir le site en direct</span>
            <ExternalLink size={12} className="text-slate-400 group-hover:text-slate-700 dark:text-slate-500 dark:group-hover:text-slate-300 shrink-0" />
          </a>
        </div>

        {/* 2. Menu de navigation structuré façon CMS Pro (WordPress / Shopify) */}
        <nav aria-label="Navigation principale" className="flex-1 px-3 py-4 overflow-y-auto space-y-6">
          <div>
            <p className="px-3 pb-2 text-[10px] font-bold uppercase tracking-wider text-slate-400 dark:text-slate-500">
              Gestion éditoriale
            </p>
            <ul className="flex flex-col gap-1">
              {editorialNav.map((item) => {
                const active = isItemActive(item);

                return (
                  <li key={item.href}>
                    <Link
                      href={item.href}
                      onClick={onClose}
                      aria-current={active ? "page" : undefined}
                      className={cn(
                        "flex items-center gap-3 rounded-lg px-3 py-2 text-xs transition-colors",
                        active
                          ? "bg-slate-900 text-white font-medium shadow-2xs dark:bg-slate-800/90 dark:text-white"
                          : "text-slate-600 hover:bg-slate-100 hover:text-slate-900 dark:text-slate-400 dark:hover:bg-slate-900/80 dark:hover:text-slate-200"
                      )}
                    >
                      <item.icon size={16} aria-hidden="true" className={active ? "text-white" : "text-slate-500 dark:text-slate-400"} />
                      <span className="truncate">{item.label}</span>
                    </Link>
                  </li>
                );
              })}
            </ul>
          </div>

          <div>
            <p className="px-3 pb-2 text-[10px] font-bold uppercase tracking-wider text-slate-400 dark:text-slate-500">
              Gouvernance & Système
            </p>
            <ul className="flex flex-col gap-1">
              {adminNav.map((item) => {
                const active = isItemActive(item);

                return (
                  <li key={item.href}>
                    <Link
                      href={item.href}
                      onClick={onClose}
                      aria-current={active ? "page" : undefined}
                      className={cn(
                        "flex items-center gap-3 rounded-lg px-3 py-2 text-xs transition-colors",
                        active
                          ? "bg-slate-900 text-white font-medium shadow-2xs dark:bg-slate-800/90 dark:text-white"
                          : "text-slate-600 hover:bg-slate-100 hover:text-slate-900 dark:text-slate-400 dark:hover:bg-slate-900/80 dark:hover:text-slate-200"
                      )}
                    >
                      <item.icon size={16} aria-hidden="true" className={active ? "text-white" : "text-slate-500 dark:text-slate-400"} />
                      <span className="truncate">{item.label}</span>
                    </Link>
                  </li>
                );
              })}
            </ul>
          </div>
        </nav>

        {/* 3. Statut Stockage & Infrastructure Multi-Tenant */}
        <div className="px-3.5 py-3 mx-3 mb-4 rounded-xl bg-slate-50 dark:bg-slate-900/50 border border-slate-200 dark:border-slate-800/60">
          <div className="flex items-center justify-between text-[11px] text-slate-600 dark:text-slate-400 mb-1.5">
            <span className="flex items-center gap-1.5 font-medium">
              <HardDrive size={12} className="text-slate-500 dark:text-slate-400" />
              Stockage MinIO
            </span>
            <span className="text-[10px] text-slate-500 font-mono">S3 Actif</span>
          </div>
          <div className="w-full bg-slate-200 dark:bg-slate-800 rounded-full h-1.5 overflow-hidden">
            <div
              className="bg-indigo-600 dark:bg-indigo-400 h-1.5 rounded-full transition-all"
              style={{ width: `${Math.max(2, usedPercent)}%` }}
            />
          </div>
          <div className="flex justify-between items-center text-[10px] text-slate-500 mt-1">
            <span>Quota utilisé</span>
            <span className="font-mono">{usedPercent}% ({usedFormatted} / 1 Go)</span>
          </div>
        </div>
      </aside>
    </>
  );
}
