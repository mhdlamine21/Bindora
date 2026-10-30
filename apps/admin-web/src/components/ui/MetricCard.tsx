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
  accentColor = "indigo",
}: MetricCardProps) {
  const accentStyles = {
    indigo: "text-indigo-600 dark:text-indigo-400 bg-indigo-50 dark:bg-indigo-950/50",
    amber: "text-amber-600 dark:text-amber-400 bg-amber-50 dark:bg-amber-950/50",
    emerald: "text-emerald-600 dark:text-emerald-400 bg-emerald-50 dark:bg-emerald-950/50",
    sky: "text-sky-600 dark:text-sky-400 bg-sky-50 dark:bg-sky-950/50",
  };

  return (
    <Link
      href={href}
      className="group relative flex flex-col justify-between rounded-xl border border-slate-200/90 bg-white p-5 shadow-xs transition-all hover:-translate-y-0.5 hover:border-indigo-500 hover:shadow-md dark:border-slate-800 dark:bg-slate-900/90 dark:hover:border-indigo-500/70"
    >
      <div className="flex items-center justify-between">
        <div className={`flex h-10 w-10 items-center justify-center rounded-xl ${accentStyles[accentColor]} transition-colors`}>
          <Icon size={20} aria-hidden="true" />
        </div>
        <div className="flex items-center gap-1 text-slate-400 group-hover:text-indigo-600 dark:text-slate-500 dark:group-hover:text-indigo-400 transition-colors">
          {badge && (
            <span className="rounded-full bg-slate-100 px-2 py-0.5 text-[10px] font-semibold text-slate-600 dark:bg-slate-800 dark:text-slate-300">
              {badge}
            </span>
          )}
          <ArrowUpRight size={15} />
        </div>
      </div>

      <div className="mt-4">
        <p className="text-3xl font-extrabold tracking-tight text-slate-900 dark:text-white transition-colors">
          {value}
        </p>
        <p className="mt-0.5 text-xs font-medium text-slate-500 dark:text-slate-400">
          {label}
        </p>
      </div>
    </Link>
  );
}
