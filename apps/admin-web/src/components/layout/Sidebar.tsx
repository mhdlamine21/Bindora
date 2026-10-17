"use client";

import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import {
  FileText,
  Image as ImageIcon,
  Users,
  ShieldCheck,
  Settings,
  LogOut,
  ExternalLink,
  Layers,
} from "lucide-react";
import { cn } from "@/lib/utils";
import { useAuth } from "@/lib/auth-context";
import { authApi } from "@/lib/api-client";

const navItems = [
  { label: "Contenus", href: "/contents", icon: FileText },
  { label: "Médias", href: "/media", icon: ImageIcon },
  { label: "Membres", href: "/members", icon: Users },
  { label: "Privacy Center", href: "/privacy-center", icon: ShieldCheck },
  { label: "Paramètres", href: "/settings", icon: Settings },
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

  return (
    <aside
      style={{ width: "var(--sidebar-width)" }}
      className="fixed inset-y-0 left-0 flex flex-col bg-slate-950 border-r border-slate-800/80 z-20"
    >
      {/* 1. Logo & Brand identity */}
      <div className="px-5 py-5 border-b border-slate-800/60">
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-2.5">
            <div className="flex h-7 w-7 items-center justify-center rounded-lg bg-indigo-600 text-white shadow-xs">
              <Layers size={16} />
            </div>
            <div>
              <span className="text-sm font-bold tracking-tight text-white block leading-none">
                Bindora
              </span>
              <span className="text-3xs text-indigo-400 font-semibold uppercase tracking-wider block mt-0.5">
                CMS Studio
              </span>
            </div>
          </div>
        </div>

        {/* Bouton rapide "Visiter le site public" comme dans la barre d'admin WordPress */}
        <div className="mt-3.5">
          <a
            href="http://localhost:3001"
            target="_blank"
            rel="noreferrer"
            className="flex items-center justify-between rounded-lg bg-slate-900/90 px-2.5 py-1.5 text-xs text-slate-300 hover:bg-indigo-950/40 hover:text-indigo-300 hover:border-indigo-800/50 border border-slate-800 transition-all group"
          >
            <span className="truncate text-2xs font-medium">Portail public</span>
            <ExternalLink size={12} className="text-slate-500 group-hover:text-indigo-400 shrink-0" />
          </a>
        </div>
      </div>

      {/* 2. Menu de navigation */}
      <nav aria-label="Navigation principale" className="flex-1 px-3 py-4 overflow-y-auto">
        <p className="px-3 pb-2 text-3xs font-bold uppercase tracking-wider text-slate-500">
          Gestion éditoriale
        </p>
        <ul className="flex flex-col gap-1">
          {navItems.map((item) => {
            const isActive = pathname.startsWith(item.href);

            return (
              <li key={item.href}>
                <Link
                  href={item.href}
                  aria-current={isActive ? "page" : undefined}
                  className={cn(
                    "flex items-center gap-3 rounded-xl px-3 py-2.5 text-xs font-semibold transition-all",
                    isActive
                      ? "bg-indigo-600 text-white shadow-md shadow-indigo-950/40"
                      : "text-slate-400 hover:bg-slate-900 hover:text-white"
                  )}
                >
                  <item.icon size={16} aria-hidden="true" className={isActive ? "text-white" : "text-slate-400"} />
                  <span>{item.label}</span>
                </Link>
              </li>
            );
          })}
        </ul>
      </nav>

      {/* 3. Profil utilisateur et Déconnexion */}
      <div className="border-t border-slate-800/60 p-3 bg-slate-950/80">
        <div className="flex items-center justify-between gap-2 rounded-xl bg-slate-900/60 p-2 border border-slate-800/60">
          <div className="flex items-center gap-2.5 min-w-0">
            <div className="flex h-7 w-7 shrink-0 items-center justify-center rounded-lg bg-indigo-700 text-xs font-bold text-white shadow-2xs">
              {userInitial}
            </div>
            <div className="min-w-0">
              <p className="truncate text-xs font-semibold text-white">{user?.name ?? "Utilisateur"}</p>
              <p className="truncate text-3xs text-slate-400">{user?.email}</p>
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
