"use client";

import { useState } from "react";
import { mediaApi, ApiError, type MediaAsset } from "@/lib/api-client";
import { Button } from "@/components/ui/Button";

interface MediaUploadCardProps {
  file: File;
  onDone: (asset: MediaAsset) => void;
  onCancel: () => void;
}

// capture alt_text et visibilite avant l envoi : le backend exige
// alt_text des que visibility=public, mieux vaut le demander ici que
// de laisser l upload echouer apres coup
export function MediaUploadCard({ file, onDone, onCancel }: MediaUploadCardProps) {
  const [altText, setAltText] = useState("");
  const [visibility, setVisibility] = useState<"private" | "public">("private");
  const [progress, setProgress] = useState<number | null>(null);
  const [error, setError] = useState<string | null>(null);

  async function handleUpload() {
    setError(null);
    setProgress(0);

    try {
      const asset = await mediaApi.upload({ file, altText, visibility }, setProgress);
      onDone(asset);
    } catch (err) {
      // message precis repris du backend (ex : type mime reel invalide,
      // texte alternatif manquant), jamais une erreur generique
      setError(err instanceof ApiError ? err.message : "Echec de l envoi.");
      setProgress(null);
    }
  }

  return (
    <div className="rounded-xl border border-dashed border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-900 p-4 shadow-2xs">
      <p className="truncate text-sm font-medium text-slate-900 dark:text-white">{file.name}</p>
      <p className="text-xs text-slate-500 dark:text-slate-400">{(file.size / 1024).toFixed(0)} Ko</p>

      <div className="mt-3 space-y-2">
        <label className="block">
          <span className="mb-1 block text-xs font-medium text-slate-700 dark:text-slate-300">
            Texte alternatif {visibility === "public" && "(obligatoire)"}
          </span>
          <input
            value={altText}
            onChange={(event) => setAltText(event.target.value)}
            className="w-full rounded-lg border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800 text-slate-900 dark:text-white px-2.5 py-1.5 text-sm focus:border-slate-400 dark:focus:border-slate-500 focus:outline-none"
          />
        </label>

        <label className="flex items-center gap-2 text-xs text-slate-700 dark:text-slate-300 cursor-pointer">
          <input
            type="checkbox"
            checked={visibility === "public"}
            onChange={(event) => setVisibility(event.target.checked ? "public" : "private")}
            className="rounded border-slate-300 dark:border-slate-700"
          />
          Destine a la publication (public)
        </label>
      </div>

      {progress !== null && (
        <div className="mt-3 h-1.5 w-full overflow-hidden rounded-full bg-slate-100 dark:bg-slate-800">
          <div
            className="h-full bg-slate-900 dark:bg-white transition-all"
            style={{ width: `${progress}%` }}
          />
        </div>
      )}

      {error && (
        <p role="alert" className="mt-2 text-xs text-[#9F1D1D]">
          {error}
        </p>
      )}

      <div className="mt-3 flex gap-2">
        <Button onClick={handleUpload} disabled={progress !== null} className="text-xs">
          {progress !== null ? `${progress}%` : "Envoyer"}
        </Button>
        <Button variant="secondary" onClick={onCancel} disabled={progress !== null} className="text-xs">
          Annuler
        </Button>
      </div>
    </div>
  );
}
