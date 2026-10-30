import { STATUS_LABELS } from "@/lib/content-workflow";

const statusConfig: Record<string, { bg: string; text: string; border: string; dot: string; dark: string }> = {
  draft: {
    bg: "bg-slate-100",
    text: "text-slate-700",
    border: "border-slate-200",
    dot: "bg-slate-400",
    dark: "dark:bg-slate-800/60 dark:text-slate-300 dark:border-slate-700",
  },
  in_review: {
    bg: "bg-amber-50",
    text: "text-amber-800",
    border: "border-amber-200",
    dot: "bg-amber-500",
    dark: "dark:bg-amber-950/50 dark:text-amber-300 dark:border-amber-900/50",
  },
  changes_requested: {
    bg: "bg-rose-50",
    text: "text-rose-800",
    border: "border-rose-200",
    dot: "bg-rose-500",
    dark: "dark:bg-rose-950/50 dark:text-rose-300 dark:border-rose-900/50",
  },
  approved: {
    bg: "bg-blue-50",
    text: "text-blue-800",
    border: "border-blue-200",
    dot: "bg-blue-500",
    dark: "dark:bg-blue-950/50 dark:text-blue-300 dark:border-blue-900/50",
  },
  scheduled: {
    bg: "bg-purple-50",
    text: "text-purple-800",
    border: "border-purple-200",
    dot: "bg-purple-500",
    dark: "dark:bg-purple-950/50 dark:text-purple-300 dark:border-purple-900/50",
  },
  published: {
    bg: "bg-emerald-50",
    text: "text-emerald-800",
    border: "border-emerald-200",
    dot: "bg-emerald-500",
    dark: "dark:bg-emerald-950/50 dark:text-emerald-300 dark:border-emerald-900/50",
  },
  archived: {
    bg: "bg-slate-100",
    text: "text-slate-500",
    border: "border-slate-200",
    dot: "bg-slate-400",
    dark: "dark:bg-slate-800/40 dark:text-slate-400 dark:border-slate-700",
  },
};

export function StatusBadge({ status }: { status: string }) {
  const cfg = statusConfig[status] ?? statusConfig.draft;

  return (
    <span
      className={`inline-flex items-center gap-1.5 rounded-full px-2.5 py-0.5 text-xs font-semibold border ${cfg.bg} ${cfg.text} ${cfg.border} ${cfg.dark} shadow-2xs transition-colors`}
    >
      <span className={`h-1.5 w-1.5 rounded-full ${cfg.dot}`} />
      <span>{STATUS_LABELS[status] ?? status}</span>
    </span>
  );
}
