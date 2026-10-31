"use client";

import { useEffect, useState, useMemo, Suspense } from "react";
import { useRouter, useSearchParams } from "next/navigation";
import {
  Plus,
  Search,
  LayoutGrid,
  List as ListIcon,
  ExternalLink,
  Edit2,
  Calendar,
  User,
  Inbox,
} from "lucide-react";
import { contentsApi, membershipsApi, type Content, ApiError } from "@/lib/api-client";
import { useAuth } from "@/lib/auth-context";
import { WORKFLOW_STATUSES, STATUS_LABELS } from "@/lib/content-workflow";
import { ContentCard } from "@/components/product/ContentCard";
import { ContentSheet } from "@/components/product/ContentSheet";
import { StatusBadge } from "@/components/ui/StatusBadge";
import { Skeleton } from "@/components/ui/Skeleton";
import { ErrorState } from "@/components/ui/States";
import { cn } from "@/lib/utils";

type PageState =
  | { kind: "loading" }
  | { kind: "error" }
  | { kind: "ready"; contents: Content[] };

const COLUMN_COLORS: Record<string, { dot: string; headerBg: string; border: string }> = {
  draft: {
    dot: "bg-slate-400",
    headerBg: "bg-slate-100/80 text-slate-700 dark:bg-slate-800/60 dark:text-slate-300",
    border: "border-slate-200 dark:border-slate-800",
  },
  in_review: {
    dot: "bg-amber-500",
    headerBg: "bg-amber-50 text-amber-800 dark:bg-amber-950/40 dark:text-amber-300",
    border: "border-amber-200 dark:border-amber-900/40",
  },
  changes_requested: {
    dot: "bg-rose-500",
    headerBg: "bg-rose-50 text-rose-800 dark:bg-rose-950/40 dark:text-rose-300",
    border: "border-rose-200 dark:border-rose-900/40",
  },
  approved: {
    dot: "bg-blue-500",
    headerBg: "bg-blue-50 text-blue-800 dark:bg-blue-950/40 dark:text-blue-300",
    border: "border-blue-200 dark:border-blue-900/40",
  },
  scheduled: {
    dot: "bg-purple-500",
    headerBg: "bg-purple-50 text-purple-800 dark:bg-purple-950/40 dark:text-purple-300",
    border: "border-purple-200 dark:border-purple-900/40",
  },
  published: {
    dot: "bg-emerald-500",
    headerBg: "bg-emerald-50 text-emerald-800 dark:bg-emerald-950/40 dark:text-emerald-300",
    border: "border-emerald-200 dark:border-emerald-900/40",
  },
  archived: {
    dot: "bg-slate-300",
    headerBg: "bg-slate-50 text-slate-500 dark:bg-slate-900/40 dark:text-slate-400",
    border: "border-slate-200 dark:border-slate-800",
  },
};

function ContentsView() {
  const { user } = useAuth();
  const router = useRouter();
  const searchParams = useSearchParams();
  const [state, setState] = useState<PageState>({ kind: "loading" });
  const [myRole, setMyRole] = useState<string | undefined>(undefined);
  const [sheetOpen, setSheetOpen] = useState(false);
  const [activeContentId, setActiveContentId] = useState<number | null>(null);

  // Vue hybride : Kanban (parcours visuel) ou Tableau / Liste (WordPress-style)
  const [viewMode, setViewMode] = useState<"kanban" | "table">("kanban");
  const [searchQuery, setSearchQuery] = useState("");
  const [selectedStatus, setSelectedStatus] = useState<string>("all");

  function load() {
    contentsApi
      .list()
      .then((result) => setState({ kind: "ready", contents: result.data }))
      .catch(() => setState({ kind: "error" }));
  }

  // Ouverture automatique depuis l URL (ex: ?action=new ou ?new=true)
  useEffect(() => {
    const action = searchParams.get("action");
    const isNew = searchParams.get("new");
    if (action === "new" || isNew === "1" || isNew === "true") {
      const timer = setTimeout(() => {
        setActiveContentId(null);
        setSheetOpen(true);
      }, 0);
      return () => clearTimeout(timer);
    }
  }, [searchParams]);

  // Écoute de l événement global émis par le bouton du header
  useEffect(() => {
    function handleOpenCreate() {
      setActiveContentId(null);
      setSheetOpen(true);
    }

    window.addEventListener("bindora:open-create-content", handleOpenCreate);
    return () => {
      window.removeEventListener("bindora:open-create-content", handleOpenCreate);
    };
  }, []);

  useEffect(() => {
    load();
    membershipsApi.list().then((result) => {
      const mine = result.data.find((m) => m.user?.id === user?.id);
      setMyRole(mine?.role);
    });
  }, [user?.id]);

  async function handleMove(content: Content, to: string) {
    try {
      await contentsApi.transition(content.id, to);
      load();
    } catch (error) {
      if (error instanceof ApiError) {
        load();
      }
    }
  }

  function openContent(id: number) {
    setActiveContentId(id);
    setSheetOpen(true);
  }

  function openCreate() {
    setActiveContentId(null);
    setSheetOpen(true);
  }

  function handleCloseSheet() {
    setSheetOpen(false);
    if (searchParams.get("action") || searchParams.get("new")) {
      router.replace("/contents");
    }
  }

  // Filtrage combiné recherche texte & statut
  const filteredContents = useMemo(() => {
    if (state.kind !== "ready") return [];
    return state.contents.filter((c) => {
      const matchesSearch =
        searchQuery.trim() === "" ||
        c.title.toLowerCase().includes(searchQuery.toLowerCase()) ||
        c.slug.toLowerCase().includes(searchQuery.toLowerCase()) ||
        (c.excerpt && c.excerpt.toLowerCase().includes(searchQuery.toLowerCase())) ||
        (c.author?.name && c.author.name.toLowerCase().includes(searchQuery.toLowerCase()));

      const matchesStatus = selectedStatus === "all" || c.status === selectedStatus;

      return matchesSearch && matchesStatus;
    });
  }, [state, searchQuery, selectedStatus]);

  if (state.kind === "loading") {
    return (
      <div className="space-y-6">
        <div className="flex items-center justify-between">
          <Skeleton className="h-8 w-48 rounded-lg" />
          <Skeleton className="h-10 w-36 rounded-lg" />
        </div>
        <div className="flex gap-4">
          <Skeleton className="h-96 w-72 rounded-2xl" />
          <Skeleton className="h-96 w-72 rounded-2xl" />
          <Skeleton className="h-96 w-72 rounded-2xl" />
          <Skeleton className="h-96 w-72 rounded-2xl" />
        </div>
      </div>
    );
  }

  if (state.kind === "error") {
    return <ErrorState message="Impossible de charger les contenus. Réessayez dans un instant." />;
  }

  return (
    <div className="space-y-6">
      {/* 1. En-tête avec métriques et CTA principal */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 border-b border-slate-200/80 dark:border-slate-800 pb-5">
        <div>
          <div className="flex items-center gap-3">
            <h1 className="text-2xl font-bold tracking-tight text-slate-900 dark:text-white">
              Contenus & Articles
            </h1>
            <span className="inline-flex items-center rounded-full bg-indigo-50 dark:bg-indigo-950/50 px-2.5 py-0.5 text-xs font-semibold text-indigo-700 dark:text-indigo-400 border border-indigo-200/60 dark:border-indigo-800/50">
              {state.contents.length} {state.contents.length > 1 ? "articles" : "article"}
            </span>
          </div>
          <p className="mt-1 text-xs text-slate-500 dark:text-slate-400">
            Créez, gérez les relectures et publiez sur le portail public en un clic.
          </p>
        </div>

        <button
          type="button"
          onClick={openCreate}
          className="inline-flex items-center justify-center gap-2 rounded-xl bg-indigo-600 dark:bg-indigo-500 px-4 py-2.5 text-sm font-semibold text-white shadow-md hover:bg-indigo-700 dark:hover:bg-indigo-600 hover:shadow-lg active:scale-[0.98] transition-all cursor-pointer"
        >
          <Plus size={17} aria-hidden="true" />
          <span>Créer un contenu</span>
        </button>
      </div>

      {/* 2. Barre d'outils WordPress : Recherche, Filtres de statut, et Sélecteur de vue */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-3 bg-white dark:bg-slate-900 p-3 rounded-2xl border border-slate-200/80 dark:border-slate-800 shadow-2xs">
        {/* Recherche instantanée */}
        <div className="relative flex-1 max-w-md">
          <Search size={16} className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400 dark:text-slate-500" />
          <input
            type="text"
            placeholder="Rechercher par titre, auteur ou mot-clé..."
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            className="w-full rounded-xl border border-slate-200 dark:border-slate-800 bg-slate-50/50 dark:bg-slate-950/60 pl-9 pr-3 py-1.5 text-xs text-slate-800 dark:text-slate-200 placeholder:text-slate-400 dark:placeholder:text-slate-500 focus:bg-white dark:focus:bg-slate-950 focus:border-indigo-600 focus:ring-2 focus:ring-indigo-600/10 focus:outline-none transition-all"
          />
        </div>

        {/* Filtres de statut rapides */}
        <div className="flex items-center gap-1.5 overflow-x-auto py-0.5">
          <button
            type="button"
            onClick={() => setSelectedStatus("all")}
            className={cn(
              "px-3 py-1.5 text-xs rounded-lg font-medium transition-all cursor-pointer shrink-0",
              selectedStatus === "all"
                ? "bg-indigo-600 text-white shadow-xs font-semibold"
                : "text-slate-600 dark:text-slate-400 hover:bg-slate-100 dark:hover:bg-slate-800"
            )}
          >
            Tous ({state.contents.length})
          </button>
          {WORKFLOW_STATUSES.map((status) => {
            const count = state.contents.filter((c) => c.status === status).length;
            if (count === 0 && selectedStatus !== status) return null;
            return (
              <button
                key={status}
                type="button"
                onClick={() => setSelectedStatus(status)}
                className={cn(
                  "px-3 py-1.5 text-xs rounded-lg font-medium transition-all cursor-pointer shrink-0",
                  selectedStatus === status
                    ? "bg-slate-900 dark:bg-indigo-600 text-white shadow-xs font-semibold"
                    : "text-slate-600 dark:text-slate-400 hover:bg-slate-100 dark:hover:bg-slate-800"
                )}
              >
                {STATUS_LABELS[status]} ({count})
              </button>
            );
          })}
        </div>

        {/* Basculeur de vue : Kanban vs Liste */}
        <div className="flex items-center rounded-xl bg-slate-100 dark:bg-slate-900 p-1 border border-slate-200/80 dark:border-slate-800 shrink-0 self-end md:self-auto">
          <button
            type="button"
            onClick={() => setViewMode("kanban")}
            aria-label="Vue Kanban"
            title="Vue Kanban (Colonnes)"
            className={cn(
              "flex items-center gap-1.5 rounded-lg px-2.5 py-1 text-xs font-medium transition-all cursor-pointer",
              viewMode === "kanban"
                ? "bg-white dark:bg-slate-800 text-indigo-700 dark:text-indigo-400 shadow-2xs font-semibold"
                : "text-slate-500 dark:text-slate-400 hover:text-slate-800 dark:hover:text-slate-200"
            )}
          >
            <LayoutGrid size={14} />
            <span className="hidden sm:inline">Tableau</span>
          </button>
          <button
            type="button"
            onClick={() => setViewMode("table")}
            aria-label="Vue Liste"
            title="Vue Liste / Tableau (Style WordPress)"
            className={cn(
              "flex items-center gap-1.5 rounded-lg px-2.5 py-1 text-xs font-medium transition-all cursor-pointer",
              viewMode === "table"
                ? "bg-white dark:bg-slate-800 text-indigo-700 dark:text-indigo-400 shadow-2xs font-semibold"
                : "text-slate-500 dark:text-slate-400 hover:text-slate-800 dark:hover:text-slate-200"
            )}
          >
            <ListIcon size={14} />
            <span className="hidden sm:inline">Liste</span>
          </button>
        </div>
      </div>

      {/* 3. VUE A : Kanban Board */}
      {viewMode === "kanban" && (
        <div className="flex gap-4 overflow-x-auto pb-6 pt-1">
          {WORKFLOW_STATUSES.map((status) => {
            const columnContents = filteredContents.filter((c) => c.status === status);
            const style = COLUMN_COLORS[status] ?? COLUMN_COLORS.draft;

            return (
              <div
                key={status}
                className="w-72 shrink-0 flex flex-col rounded-2xl bg-slate-100/70 dark:bg-slate-900/60 p-3.5 border border-slate-200/80 dark:border-slate-800/80 min-h-[500px]"
              >
                {/* Header de colonne */}
                <div className="mb-3 flex items-center justify-between px-1">
                  <div className="flex items-center gap-2">
                    <span className={cn("h-2.5 w-2.5 rounded-full shadow-2xs", style.dot)} />
                    <span className="text-xs font-bold text-slate-800 dark:text-slate-200">
                      {STATUS_LABELS[status]}
                    </span>
                  </div>
                  <span className="inline-flex h-5 min-w-5 items-center justify-center rounded-full bg-white dark:bg-slate-800 px-1.5 text-2xs font-bold text-slate-600 dark:text-slate-300 shadow-2xs border border-slate-200/60 dark:border-slate-700/60">
                    {columnContents.length}
                  </span>
                </div>

                {/* Liste des cartes de contenu */}
                <div className="flex flex-col gap-2.5 flex-1">
                  {columnContents.length === 0 ? (
                    <div className="flex flex-col items-center justify-center rounded-xl border border-dashed border-slate-200 dark:border-slate-800 p-6 text-center text-slate-400 dark:text-slate-500 my-auto">
                      <Inbox size={24} className="stroke-[1.5] text-slate-300 dark:text-slate-600 mb-1" />
                      <p className="text-xs font-medium">Aucun article</p>
                      <p className="text-3xs text-slate-400 dark:text-slate-500 mt-0.5">à cette étape</p>
                      {status === "draft" && (
                        <button
                          type="button"
                          onClick={openCreate}
                          className="mt-3 inline-flex items-center gap-1.5 rounded-lg bg-indigo-50 dark:bg-indigo-950/60 text-indigo-700 dark:text-indigo-400 border border-indigo-200/80 dark:border-indigo-800 px-2.5 py-1 text-2xs font-semibold hover:bg-indigo-100 dark:hover:bg-indigo-900 transition-colors cursor-pointer"
                        >
                          <Plus size={12} />
                          <span>Créer un brouillon</span>
                        </button>
                      )}
                    </div>
                  ) : (
                    columnContents.map((content) => (
                      <ContentCard
                        key={content.id}
                        content={content}
                        myRole={myRole}
                        onOpen={() => openContent(content.id)}
                        onMove={(to) => handleMove(content, to)}
                      />
                    ))
                  )}
                </div>
              </div>
            );
          })}
        </div>
      )}

      {/* 4. VUE B : Tableau / Liste (WordPress Post Manager) */}
      {viewMode === "table" && (
        <div className="rounded-2xl border border-slate-200/80 dark:border-slate-800 bg-white dark:bg-slate-900 shadow-2xs overflow-hidden">
          {filteredContents.length === 0 ? (
            <div className="p-12 text-center">
              <Inbox size={36} className="mx-auto text-slate-300 dark:text-slate-600 mb-2" />
              <p className="text-sm font-semibold text-slate-700 dark:text-slate-300">Aucun article ne correspond à votre filtre</p>
              <p className="text-xs text-slate-500 dark:text-slate-400 mt-1 mb-4">Modifiez vos critères ou commencez à rédiger dès maintenant.</p>
              <button
                type="button"
                onClick={openCreate}
                className="inline-flex items-center gap-1.5 rounded-xl bg-indigo-600 dark:bg-indigo-500 px-4 py-2 text-xs font-semibold text-white shadow-xs hover:bg-indigo-700 dark:hover:bg-indigo-600 transition-colors cursor-pointer"
              >
                <Plus size={14} />
                <span>Créer un contenu</span>
              </button>
            </div>
          ) : (
            <div className="overflow-x-auto">
              <table className="w-full text-left text-sm">
                <thead>
                  <tr className="border-b border-slate-200 dark:border-slate-800 bg-slate-50/70 dark:bg-slate-950/70 text-xs font-semibold text-slate-600 dark:text-slate-400">
                    <th className="px-6 py-3.5">Titre de l article</th>
                    <th className="px-6 py-3.5">Auteur</th>
                    <th className="px-6 py-3.5">Statut</th>
                    <th className="px-6 py-3.5">Dernière mise à jour</th>
                    <th className="px-6 py-3.5 text-right">Actions</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100 dark:divide-slate-800/80">
                  {filteredContents.map((item) => (
                    <tr
                      key={item.id}
                      className="group hover:bg-slate-50/70 dark:hover:bg-slate-800/40 transition-colors"
                    >
                      <td className="px-6 py-4">
                        <button
                          type="button"
                          onClick={() => openContent(item.id)}
                          className="font-semibold text-slate-900 group-hover:text-indigo-600 transition-colors text-left cursor-pointer"
                        >
                          {item.title}
                        </button>
                        {item.excerpt && (
                          <p className="text-xs text-slate-500 line-clamp-1 mt-0.5 max-w-md">
                            {item.excerpt}
                          </p>
                        )}
                        <span className="font-mono text-2xs text-slate-400 mt-1 block">
                          /articles/{item.slug}
                        </span>
                      </td>

                      <td className="px-6 py-4 text-xs text-slate-600 whitespace-nowrap">
                        <div className="flex items-center gap-1.5">
                          <User size={13} className="text-slate-400" />
                          <span>{item.author?.name ?? "Inconnu"}</span>
                        </div>
                      </td>

                      <td className="px-6 py-4 whitespace-nowrap">
                        <StatusBadge status={item.status} />
                      </td>

                      <td className="px-6 py-4 text-xs text-slate-500 whitespace-nowrap">
                        <div className="flex items-center gap-1.5">
                          <Calendar size={13} className="text-slate-400" />
                          <span>
                            {item.updated_at
                              ? new Date(item.updated_at).toLocaleDateString("fr-FR", {
                                  year: "numeric",
                                  month: "short",
                                  day: "numeric",
                                })
                              : "-"}
                          </span>
                        </div>
                      </td>

                      <td className="px-6 py-4 text-right whitespace-nowrap">
                        <div className="flex items-center justify-end gap-2">
                          {item.status === "published" && (
                            <a
                              href={`http://localhost:3001/articles/${item.slug}`}
                              target="_blank"
                              rel="noreferrer"
                              title="Voir en ligne"
                              className="rounded-lg p-1.5 text-slate-500 hover:bg-slate-100 hover:text-indigo-600 transition-colors"
                            >
                              <ExternalLink size={15} />
                            </a>
                          )}
                          <button
                            type="button"
                            onClick={() => openContent(item.id)}
                            className="inline-flex items-center gap-1 rounded-lg border border-slate-200 px-2.5 py-1 text-xs font-semibold text-slate-700 hover:bg-slate-100 hover:text-slate-900 transition-colors cursor-pointer"
                          >
                            <Edit2 size={13} />
                            <span>Modifier</span>
                          </button>
                        </div>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </div>
      )}

      {/* 5. Modale d'édition / création inspirée de Gutenberg */}
      <ContentSheet
        isOpen={sheetOpen}
        onClose={handleCloseSheet}
        onSaved={() => {
          handleCloseSheet();
          load();
        }}
        contentId={activeContentId}
        myRole={myRole}
        myUserId={user?.id}
      />
    </div>
  );
}

export default function ContentsPage() {
  return (
    <Suspense
      fallback={
        <div className="space-y-6">
          <div className="flex items-center justify-between">
            <Skeleton className="h-8 w-48 rounded-lg" />
            <Skeleton className="h-10 w-36 rounded-lg" />
          </div>
          <div className="flex gap-4">
            <Skeleton className="h-96 w-72 rounded-2xl" />
            <Skeleton className="h-96 w-72 rounded-2xl" />
            <Skeleton className="h-96 w-72 rounded-2xl" />
          </div>
        </div>
      }
    >
      <ContentsView />
    </Suspense>
  );
}
