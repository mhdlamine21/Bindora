"use client";

import { useEffect, useRef, useState } from "react";
import { Upload } from "lucide-react";
import { mediaApi, type MediaAsset } from "@/lib/api-client";
import { MediaCard } from "@/components/product/MediaCard";
import { MediaUploadCard } from "@/components/product/MediaUploadCard";
import { Skeleton } from "@/components/ui/Skeleton";
import { EmptyState, ErrorState } from "@/components/ui/States";

type PageState =
  | { kind: "loading" }
  | { kind: "error" }
  | { kind: "ready"; assets: MediaAsset[] };

export default function MediaPage() {
  const [state, setState] = useState<PageState>({ kind: "loading" });
  const [search, setSearch] = useState("");
  const [pendingFiles, setPendingFiles] = useState<File[]>([]);
  const fileInputRef = useRef<HTMLInputElement>(null);

  function load(searchValue?: string) {
    mediaApi
      .list({ search: searchValue })
      .then((result) => setState({ kind: "ready", assets: result.data }))
      .catch(() => setState({ kind: "error" }));
  }

  useEffect(() => {
    load();
  }, []);

  function handleSearchSubmit(event: React.FormEvent) {
    event.preventDefault();
    setState({ kind: "loading" });
    load(search);
  }

  function handleFilesSelected(event: React.ChangeEvent<HTMLInputElement>) {
    const files = Array.from(event.target.files ?? []);
    setPendingFiles((current) => [...current, ...files]);
    event.target.value = "";
  }

  async function handleDelete(asset: MediaAsset) {
    await mediaApi.delete(asset.id);
    load(search);
  }

  return (
    <div>
      <div className="mb-6 flex flex-wrap items-center justify-between gap-3">
        <h1 className="text-xl font-medium text-ink">Mediatheque</h1>

        <div className="flex items-center gap-3">
          <form onSubmit={handleSearchSubmit}>
            <label className="sr-only" htmlFor="media-search">
              Rechercher un fichier
            </label>
            <input
              id="media-search"
              value={search}
              onChange={(event) => setSearch(event.target.value)}
              placeholder="Rechercher..."
              className="rounded-md border border-border px-3 py-2 text-sm focus:border-indigo focus:outline-none"
            />
          </form>

          <button
            type="button"
            onClick={() => fileInputRef.current?.click()}
            className="flex items-center gap-1.5 rounded-md bg-indigo px-3 py-2 text-sm font-medium text-white hover:bg-indigo-dark"
          >
            <Upload size={16} aria-hidden="true" />
            Televerser
          </button>
          <input
            ref={fileInputRef}
            type="file"
            multiple
            accept="image/jpeg,image/png,image/webp,application/pdf"
            onChange={handleFilesSelected}
            className="sr-only"
          />
        </div>
      </div>

      {pendingFiles.length > 0 && (
        <div className="mb-6 grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
          {pendingFiles.map((file, index) => (
            <MediaUploadCard
              key={`${file.name}-${index}`}
              file={file}
              onCancel={() => setPendingFiles((current) => current.filter((_, i) => i !== index))}
              onDone={() => {
                setPendingFiles((current) => current.filter((_, i) => i !== index));
                load(search);
              }}
            />
          ))}
        </div>
      )}

      {state.kind === "loading" && (
        <div className="grid gap-3 sm:grid-cols-3 lg:grid-cols-5">
          <Skeleton className="h-40" />
          <Skeleton className="h-40" />
          <Skeleton className="h-40" />
        </div>
      )}

      {state.kind === "error" && (
        <ErrorState message="Impossible de charger la mediatheque. Reessayez dans un instant." />
      )}

      {state.kind === "ready" && state.assets.length === 0 && pendingFiles.length === 0 && (
        <EmptyState message="Aucun media pour le moment." />
      )}

      {state.kind === "ready" && state.assets.length > 0 && (
        <div className="grid gap-3 sm:grid-cols-3 lg:grid-cols-5">
          {state.assets.map((asset) => (
            <MediaCard key={asset.id} asset={asset} onDelete={() => handleDelete(asset)} />
          ))}
        </div>
      )}
    </div>
  );
}
