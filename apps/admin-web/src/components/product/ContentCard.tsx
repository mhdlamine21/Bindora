"use client";

import { Edit3, Calendar, ArrowRightCircle } from "lucide-react";
import type { Content } from "@/lib/api-client";
import { getAllowedTransitions, STATUS_LABELS } from "@/lib/content-workflow";

interface ContentCardProps {
  content: Content;
  myRole: string | undefined;
  onOpen: () => void;
  onMove: (to: string) => void;
}

export function ContentCard({ content, myRole, onOpen, onMove }: ContentCardProps) {
  const allowedTransitions = getAllowedTransitions(content.status, myRole);

  const authorInitials = content.author?.name
    ? content.author.name
        .split(" ")
        .map((n) => n[0])
        .join("")
        .toUpperCase()
        .slice(0, 2)
    : "B";

  return (
    <div className="group relative rounded-xl border border-slate-200/90 bg-white p-3.5 shadow-2xs hover:border-indigo-300 dark:border-slate-800 dark:bg-slate-900 dark:hover:border-indigo-500/50 hover:shadow-md hover:-translate-y-0.5 transition-all duration-200">
      <div className="flex items-start justify-between gap-2">
        <button
          type="button"
          onClick={onOpen}
          className="block w-full text-left font-semibold text-sm text-slate-900 dark:text-slate-100 group-hover:text-indigo-600 dark:group-hover:text-indigo-400 transition-colors cursor-pointer line-clamp-2"
        >
          {content.title}
        </button>
        <button
          type="button"
          onClick={onOpen}
          aria-label="Modifier l article"
          className="opacity-0 group-hover:opacity-100 p-1 text-slate-400 hover:text-indigo-600 dark:hover:text-indigo-400 transition-opacity shrink-0 cursor-pointer"
        >
          <Edit3 size={14} />
        </button>
      </div>

      {content.excerpt && (
        <p className="mt-1.5 text-xs text-slate-500 dark:text-slate-400 line-clamp-2 leading-relaxed">
          {content.excerpt}
        </p>
      )}

      <div className="mt-3 flex items-center justify-between border-t border-slate-100 dark:border-slate-800 pt-2.5 text-2xs text-slate-400">
        <div className="flex items-center gap-1.5">
          <div className="flex h-5 w-5 items-center justify-center rounded-full bg-indigo-50 text-indigo-700 dark:bg-indigo-950/60 dark:text-indigo-300 font-bold text-3xs border border-indigo-100 dark:border-indigo-800/40">
            {authorInitials}
          </div>
          <span className="truncate max-w-[90px] text-slate-600 dark:text-slate-300 font-medium">
            {content.author?.name ?? "Auteur"}
          </span>
        </div>

        {content.published_at ? (
          <span className="flex items-center gap-1 text-slate-500 dark:text-slate-400">
            <Calendar size={11} />
            <span>{new Date(content.published_at).toLocaleDateString("fr-FR", { day: "numeric", month: "short" })}</span>
          </span>
        ) : (
          <span className="text-3xs uppercase tracking-wider text-slate-400">
            {content.type}
          </span>
        )}
      </div>

      {/* Menu d action de transition rapide accessible */}
      {allowedTransitions.length > 0 && (
        <div className="mt-3 pt-2.5 border-t border-dashed border-slate-200 dark:border-slate-800">
          <label htmlFor={`transition-${content.id}`} className="sr-only">
            Changer le statut de {content.title}
          </label>
          <div className="flex items-center gap-1.5">
            <ArrowRightCircle size={13} className="text-slate-400 dark:text-slate-500 shrink-0" />
            <select
              id={`transition-${content.id}`}
              defaultValue=""
              onChange={(e) => {
                if (e.target.value) {
                  onMove(e.target.value);
                  e.target.value = "";
                }
              }}
              className="w-full text-2xs rounded-lg border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-950 px-2 py-1 text-slate-700 dark:text-slate-300 hover:border-indigo-400 focus:outline-none focus:ring-1 focus:ring-indigo-500 cursor-pointer"
            >
              <option value="" disabled>Passer à l étape...</option>
              {allowedTransitions.map((status) => (
                <option key={status} value={status}>
                  → {STATUS_LABELS[status] ?? status}
                </option>
              ))}
            </select>
          </div>
        </div>
      )}
    </div>
  );
}
