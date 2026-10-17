"use client";

import { FileText, ImageOff, Trash2 } from "lucide-react";
import type { MediaAsset } from "@/lib/api-client";

interface MediaCardProps {
  asset: MediaAsset;
  onDelete: () => void;
}

export function MediaCard({ asset, onDelete }: MediaCardProps) {
  const isImage = asset.mime_type.startsWith("image/");

  return (
    <div className="overflow-hidden rounded-lg border border-border bg-white">
      <div className="flex h-28 items-center justify-center bg-surface-light">
        {isImage ? (
          // eslint-disable-next-line @next/next/no-img-element
          <img
            src={asset.url}
            alt={asset.alt_text ?? ""}
            className="h-full w-full object-cover"
          />
        ) : (
          <FileText size={28} className="text-text-muted" aria-hidden="true" />
        )}
      </div>

      <div className="p-2.5">
        <p className="truncate text-xs font-medium text-ink">{asset.original_filename}</p>

        {asset.visibility === "public" && !asset.alt_text && (
          <p className="mt-1 flex items-center gap-1 text-[11px] text-[#9F1D1D]">
            <ImageOff size={11} aria-hidden="true" />
            Texte alternatif manquant
          </p>
        )}

        <div className="mt-2 flex items-center justify-between">
          <span className="text-[11px] text-text-muted">
            {asset.visibility === "public" ? "Public" : "Prive"}
          </span>
          <button
            type="button"
            onClick={onDelete}
            aria-label={`Supprimer ${asset.original_filename}`}
            className="text-text-muted hover:text-[#9F1D1D]"
          >
            <Trash2 size={13} aria-hidden="true" />
          </button>
        </div>
      </div>
    </div>
  );
}
