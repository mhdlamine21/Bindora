import Link from "next/link";
import type { LucideIcon } from "lucide-react";
import { ArrowUpRight } from "lucide-react";

interface MetricCardProps {
  label: string;
  value: number;
  href: string;
  icon: LucideIcon;
  badge?: string;
  accentColor?: "indigo" | "amber" | "emerald" | "sky";
}

export function MetricCard({
  label,
  value,
  href,
  icon: Icon,
  badge,
}: MetricCardProps) {
  return (
    <Link
      href={href}
      className="group relative flex flex-col justify-between rounded-xl border border-slate-200/80 bg-white p-4 shadow-2xs transition-all hover:border-slate-300 dark:border-slate-800 dark:bg-slate-900 dark:hover:border-slate-700"
    >
      <div className="flex items-center justify-between">
        <span className="text-xs font-semibold text-slate-500 dark:text-slate-400">
          {label}
        </span>
        <div className="flex items-center gap-1.5 text-slate-400 group-hover:text-slate-700 dark:group-hover:text-slate-200 transition-colors">
          {badge && (
            <span className="rounded-md bg-slate-100 px-1.5 py-0.5 text-[10px] font-medium text-slate-600 dark:bg-slate-800 dark:text-slate-300">
              {badge}
            </span>
          )}
          <ArrowUpRight size={13} />
        </div>
      </div>

      <div className="mt-3 flex items-baseline justify-between">
        <p className="text-2xl sm:text-3xl font-bold tracking-tight text-slate-900 dark:text-white">
          {value}
        </p>
        <div className="rounded-lg bg-slate-50 dark:bg-slate-800/80 p-2 text-slate-500 dark:text-slate-400 border border-slate-100 dark:border-slate-800">
          <Icon size={16} aria-hidden="true" />
        </div>
      </div>
    </Link>
  );
}
