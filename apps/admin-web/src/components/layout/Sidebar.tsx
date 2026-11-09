"use client";

import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import {
  LayoutDashboard,
  FileText,
  Image as ImageIcon,
  Users,
  ShieldCheck,
  Settings,
  LogOut,
  ExternalLink,
  HardDrive,
} from "lucide-react";
import { cn } from "@/lib/utils";
import { useAuth } from "@/lib/auth-context";
import { authApi, getPublicSiteUrl } from "@/lib/api-client";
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

export function Sidebar() {
  const pathname = usePathname();
  const router = useRouter();
  const { user, refresh } = useAuth();

  async function handleLogout() {
    await authApi.logout();
    await refresh();
    router.push("/login");
  }

  const userInitial = user?.name ? user.name[0].toUpperCase() : "U";
  const publicUrl = getPublicSiteUrl(user?.active_organization?.slug);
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
    <aside
      style={{ width: "var(--sidebar-width)" }}
      className="fixed inset-y-0 left-0 flex flex-col bg-slate-950 border-r border-slate-800/80 z-20 transition-colors"
    >
      {/* 1. Logo officiel Bindora */}
      <div className="px-5 py-5 border-b border-slate-800/60">
        <Link href="/" className="block focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-indigo-500 rounded-lg">
          <BindoraLogo size="md" />
        </Link>

        {/* Bouton rapide "Portail public" inspiré de WordPress Admin Bar */}
        <div className="mt-3.5">
          <a
            href={publicUrl}
            target="_blank"
            rel="noreferrer"
            className="flex items-center justify-between rounded-lg bg-slate-900/90 px-3 py-1.5 text-xs text-slate-300 hover:bg-slate-800 hover:text-white hover:border-slate-700 border border-slate-800 transition-all group"
          >
            <span className="truncate text-[11px] font-medium">Voir le site en direct</span>
            <ExternalLink size={12} className="text-slate-500 group-hover:text-slate-300 shrink-0" />
          </a>
        </div>
      </div>

      {/* 2. Menu de navigation structuré façon CMS Pro (WordPress / Shopify) */}
      <nav aria-label="Navigation principale" className="flex-1 px-3 py-4 overflow-y-auto space-y-6">
        <div>
          <p className="px-3 pb-2 text-[10px] font-bold uppercase tracking-wider text-slate-500">
            Gestion éditoriale
          </p>
          <ul className="flex flex-col gap-1">
            {editorialNav.map((item) => {
              const active = isItemActive(item);

              return (
                <li key={item.href}>
                  <Link
                    href={item.href}
                    aria-current={active ? "page" : undefined}
                    className={cn(
                      "flex items-center gap-3 rounded-lg px-3 py-2 text-xs transition-colors",
                      active
                        ? "bg-slate-800/90 text-white font-medium border-l-2 border-slate-300 dark:border-white shadow-2xs"
                        : "text-slate-400 hover:bg-slate-900/80 hover:text-slate-200"
                    )}
                  >
                    <item.icon size={16} aria-hidden="true" className={active ? "text-white" : "text-slate-400"} />
                    <span className="truncate">{item.label}</span>
                  </Link>
                </li>
              );
            })}
          </ul>
        </div>

        <div>
          <p className="px-3 pb-2 text-[10px] font-bold uppercase tracking-wider text-slate-500">
            Gouvernance & Système
          </p>
          <ul className="flex flex-col gap-1">
            {adminNav.map((item) => {
              const active = isItemActive(item);

              return (
                <li key={item.href}>
                  <Link
                    href={item.href}
                    aria-current={active ? "page" : undefined}
                    className={cn(
                      "flex items-center gap-3 rounded-lg px-3 py-2 text-xs transition-colors",
                      active
                        ? "bg-slate-800/90 text-white font-medium border-l-2 border-slate-300 dark:border-white shadow-2xs"
                        : "text-slate-400 hover:bg-slate-900/80 hover:text-slate-200"
                    )}
                  >
                    <item.icon size={16} aria-hidden="true" className={active ? "text-white" : "text-slate-400"} />
                    <span className="truncate">{item.label}</span>
                  </Link>
                </li>
              );
            })}
          </ul>
        </div>
      </nav>

      {/* 3. Statut Stockage & Infrastructure Multi-Tenant */}
      <div className="px-3.5 py-3 mx-3 mb-2 rounded-xl bg-slate-900/50 border border-slate-800/60">
        <div className="flex items-center justify-between text-[11px] text-slate-400 mb-1.5">
          <span className="flex items-center gap-1.5 font-medium">
            <HardDrive size={12} className="text-slate-400" />
            Stockage MinIO
          </span>
          <span className="text-[10px] text-slate-500 font-mono">S3 Actif</span>
        </div>
        <div className="w-full bg-slate-800 rounded-full h-1.5 overflow-hidden">
          <div
            className="bg-slate-400 dark:bg-slate-300 h-1.5 rounded-full transition-all"
            style={{ width: `${Math.max(2, usedPercent)}%` }}
          />
        </div>
        <div className="flex justify-between items-center text-[10px] text-slate-500 mt-1">
          <span>Quota utilisé</span>
          <span className="font-mono">{usedPercent}% ({usedFormatted} / 1 Go)</span>
        </div>
      </div>

      {/* 4. Profil utilisateur et Déconnexion */}
      <div className="border-t border-slate-800/60 p-3 bg-slate-950">
        <div className="flex items-center justify-between gap-2 rounded-xl bg-slate-900/50 p-2 border border-slate-800/60">
          <div className="flex items-center gap-2.5 min-w-0">
            <div className="flex h-7 w-7 shrink-0 items-center justify-center rounded-lg bg-slate-800 border border-slate-700 text-xs font-semibold text-slate-200 shadow-2xs">
              {userInitial}
            </div>
            <div className="min-w-0">
              <p className="truncate text-xs font-semibold text-white">{user?.name ?? "Utilisateur"}</p>
              <p className="truncate text-[10px] text-slate-400">{user?.email ?? "admin@bindora.app"}</p>
            </div>
          </div>
          <button
            type="button"
            onClick={handleLogout}
            aria-label="Se déconnecter"
            title="Se déconnecter"
            className="shrink-0 rounded-lg p-1.5 text-slate-400 hover:bg-slate-800 hover:text-white transition-colors cursor-pointer"
          >
            <LogOut size={15} aria-hidden="true" />
          </button>
        </div>
      </div>
    </aside>
  );
}
