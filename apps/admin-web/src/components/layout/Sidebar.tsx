"use client";

import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { FileText, Image as ImageIcon, Users, ShieldCheck, Settings, LogOut } from "lucide-react";
import { cn } from "@/lib/utils";
import { useAuth } from "@/lib/auth-context";
import { authApi } from "@/lib/api-client";

const navItems = [
  { label: "Contenus", href: "/contents", icon: FileText },
  { label: "Medias", href: "/media", icon: ImageIcon },
  { label: "Membres", href: "/members", icon: Users },
  { label: "Privacy Center", href: "/privacy-center", icon: ShieldCheck },
  { label: "Parametres", href: "/settings", icon: Settings },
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

  return (
    <aside
      style={{ width: "var(--sidebar-width)" }}
      className="fixed inset-y-0 left-0 flex flex-col bg-ink"
    >
      <div className="px-5 py-5">
        {/* le logo sera integre plus tard, texte seul en attendant */}
        <span className="text-sm font-medium text-white">Bindora</span>
      </div>

      <nav aria-label="Navigation principale" className="flex-1 px-3">
        <ul className="flex flex-col gap-1">
          {navItems.map((item) => {
            const isActive = pathname.startsWith(item.href);

            return (
              <li key={item.href}>
                <Link
                  href={item.href}
                  aria-current={isActive ? "page" : undefined}
                  className={cn(
                    "flex items-center gap-2.5 rounded-md px-3 py-2 text-sm transition-colors",
                    isActive
                      ? "bg-indigo text-white"
                      : "text-[#94A3B8] hover:bg-white/5 hover:text-white"
                  )}
                >
                  <item.icon size={17} aria-hidden="true" />
                  {item.label}
                </Link>
              </li>
            );
          })}
        </ul>
      </nav>

      <div className="border-t border-white/10 px-3 py-4">
        <div className="flex items-center justify-between gap-2 rounded-md px-2 py-1.5">
          <div className="min-w-0">
            <p className="truncate text-sm text-white">{user?.name}</p>
            <p className="truncate text-xs text-[#94A3B8]">{user?.email}</p>
          </div>
          <button
            type="button"
            onClick={handleLogout}
            aria-label="Se deconnecter"
            className="shrink-0 rounded-md p-1.5 text-[#94A3B8] hover:bg-white/5 hover:text-white"
          >
            <LogOut size={16} aria-hidden="true" />
          </button>
        </div>
      </div>
    </aside>
  );
}
