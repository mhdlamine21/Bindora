"use client";

import { ArrowRight, Sparkles } from "lucide-react";

export function StickyMobileCTA() {
  return (
    <div className="fixed bottom-0 inset-x-0 z-30 sm:hidden border-t border-slate-200/90 bg-white/95 px-4 py-2.5 backdrop-blur-md shadow-lg dark:border-slate-800 dark:bg-slate-950/95">
      <div className="flex items-center justify-between gap-3">
        <div className="flex items-center gap-2">
          <div className="flex h-7 w-7 items-center justify-center rounded-lg bg-indigo-50 text-indigo-600 dark:bg-indigo-950/60 dark:text-indigo-400">
            <Sparkles size={14} />
          </div>
          <div className="flex flex-col">
            <span className="text-xs font-bold text-slate-900 dark:text-white leading-none">
              Bindora CMS
            </span>
            <span className="text-[10px] text-slate-500 dark:text-slate-400 mt-0.5">
              Multi-tenant
            </span>
          </div>
        </div>

        <a
          href={`${process.env.NEXT_PUBLIC_ADMIN_URL ?? "http://localhost:3000"}/register`}
          className="inline-flex items-center gap-1.5 rounded-xl bg-indigo-600 px-3.5 py-1.5 text-xs font-semibold text-white shadow-xs hover:bg-indigo-700 active:scale-95 transition-all"
        >
          <span>Essai gratuit</span>
          <ArrowRight size={13} />
        </a>
      </div>
    </div>
  );
}
