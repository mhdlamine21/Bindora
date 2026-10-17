import { Skeleton } from "@/components/ui/Skeleton";

// squelette plutot qu un loader plein ecran intrusif, exigence explicite
// du document ("no intrusive full-page loader")
export default function Loading() {
  return (
    <div role="status" className="mx-auto max-w-6xl px-4 py-16 sm:px-6">
      <span className="sr-only">Chargement de la page…</span>
      <Skeleton className="h-8 w-2/3" />
      <Skeleton className="mt-4 h-4 w-1/2" />
      <div className="mt-10 grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
        <Skeleton className="h-40" />
        <Skeleton className="h-40" />
        <Skeleton className="h-40" />
      </div>
    </div>
  );
}
