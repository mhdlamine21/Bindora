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
    <div className="group relative rounded-xl border border-slate-200/90 bg-white p-3.5 shadow-2xs hover:border-indigo-300 hover:shadow-md hover:-translate-y-0.5 transition-all duration-200">
      <div className="flex items-start justify-between gap-2">
        <button
          type="button"
          onClick={onOpen}
          className="block w-full text-left font-semibold text-sm text-slate-900 group-hover:text-indigo-700 transition-colors cursor-pointer line-clamp-2"
        >
          {content.title}
        </button>
        <button
          type="button"
          onClick={onOpen}
          aria-label="Modifier l article"
          className="opacity-0 group-hover:opacity-100 p-1 text-slate-400 hover:text-indigo-600 transition-opacity shrink-0 cursor-pointer"
        >
          <Edit3 size={14} />
        </button>
      </div>

      {content.excerpt && (
        <p className="mt-1.5 text-xs text-slate-500 line-clamp-2 leading-relaxed">
          {content.excerpt}
        </p>
      )}

      <div className="mt-3 flex items-center justify-between border-t border-slate-100 pt-2.5 text-2xs text-slate-400">
        <div className="flex items-center gap-1.5">
          <div className="flex h-5 w-5 items-center justify-center rounded-full bg-indigo-50 text-indigo-700 font-bold text-3xs border border-indigo-100">
            {authorInitials}
          </div>
          <span className="truncate max-w-[90px] text-slate-600 font-medium">
            {content.author?.name ?? "Auteur"}
          </span>
        </div>

        {content.updated_at && (
          <span className="flex items-center gap-1 text-slate-400">
            <Calendar size={11} />
            <span>{new Date(content.updated_at).toLocaleDateString("fr-FR", { month: "short", day: "numeric" })}</span>
          </span>
        )}
      </div>

      {allowedTransitions.length > 0 && (
        <div className="mt-2.5 pt-2 border-t border-slate-100/80">
          <label className="block">
            <span className="sr-only">Déplacer « {content.title} » vers</span>
            <div className="relative flex items-center">
              <select
                value={content.status}
                onChange={(event) => onMove(event.target.value)}
                className="w-full appearance-none rounded-lg border border-slate-200 bg-slate-50/80 px-2.5 py-1.5 text-xs font-medium text-slate-700 hover:bg-slate-100 hover:border-slate-300 focus:border-indigo-600 focus:outline-none transition-colors cursor-pointer pr-6"
              >
                <option value={content.status} disabled>
                  Changer d étape...
                </option>
                {allowedTransitions.map((status) => (
                  <option key={status} value={status}>
                    Deplacer vers {STATUS_LABELS[status]}
                  </option>
                ))}
              </select>
              <ArrowRightCircle
                size={13}
                className="pointer-events-none absolute right-2 text-slate-400"
              />
            </div>
          </label>
        </div>
      )}
    </div>
  );
}
