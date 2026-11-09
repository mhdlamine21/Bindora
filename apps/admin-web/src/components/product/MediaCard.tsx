"use client";

import { useState } from "react";
import { FileText, ImageOff, Trash2, Copy, Check } from "lucide-react";
import type { MediaAsset } from "@/lib/api-client";

interface MediaCardProps {
  asset: MediaAsset;
  onDelete: () => void;
}

export function MediaCard({ asset, onDelete }: MediaCardProps) {
  const isImage = asset.mime_type.startsWith("image/");
  const [copied, setCopied] = useState(false);

  async function handleCopyUrl() {
    try {
      await navigator.clipboard.writeText(asset.url);
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    } catch {
      // ignore clipboard errors
    }
  }

  return (
    <div className="overflow-hidden rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 shadow-2xs hover:border-slate-300 dark:hover:border-slate-700 transition-colors">
      <div className="flex h-28 items-center justify-center bg-slate-50 dark:bg-slate-950/60 border-b border-slate-100 dark:border-slate-800">
        {isImage ? (
          // eslint-disable-next-line @next/next/no-img-element
          <img
            src={asset.url}
            alt={asset.alt_text ?? ""}
            className="h-full w-full object-cover"
          />
        ) : (
          <FileText size={28} className="text-slate-400 dark:text-slate-500" aria-hidden="true" />
        )}
      </div>

      <div className="p-3">
        <p className="truncate text-xs font-medium text-slate-800 dark:text-slate-200">{asset.original_filename}</p>

        {asset.visibility === "public" && !asset.alt_text && (
          <p className="mt-1 flex items-center gap-1 text-[11px] text-amber-600 dark:text-amber-400">
            <ImageOff size={11} aria-hidden="true" />
            Texte alternatif manquant
          </p>
        )}

        <div className="mt-2.5 flex items-center justify-between gap-2">
          <span className="inline-flex items-center px-1.5 py-0.5 rounded text-[10px] font-medium bg-slate-100 dark:bg-slate-800 text-slate-600 dark:text-slate-300 border border-slate-200/50 dark:border-slate-700/50">
            {asset.visibility === "public" ? "Public" : "Prive"}
          </span>
          <div className="flex items-center gap-1.5">
            <button
              type="button"
              onClick={handleCopyUrl}
              title="Copier l URL du fichier"
              aria-label={`Copier l URL de ${asset.original_filename}`}
              className="inline-flex items-center gap-1 rounded px-1.5 py-0.5 text-[10px] font-medium text-slate-500 hover:bg-slate-100 hover:text-slate-900 dark:text-slate-400 dark:hover:bg-slate-800 dark:hover:text-white transition-colors cursor-pointer"
            >
              {copied ? <Check size={11} className="text-emerald-500" /> : <Copy size={11} />}
              <span>{copied ? "Copié" : "URL"}</span>
            </button>
            <button
              type="button"
              onClick={onDelete}
              aria-label={`Supprimer ${asset.original_filename}`}
              className="text-slate-400 hover:text-rose-600 dark:hover:text-rose-400 transition-colors cursor-pointer"
            >
              <Trash2 size={13} aria-hidden="true" />
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}
