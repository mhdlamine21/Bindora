"use client";

import { useEffect, useState } from "react";
import { Plus } from "lucide-react";
import { contentsApi, membershipsApi, type Content, ApiError } from "@/lib/api-client";
import { useAuth } from "@/lib/auth-context";
import { WORKFLOW_STATUSES, STATUS_LABELS } from "@/lib/content-workflow";
import { ContentCard } from "@/components/product/ContentCard";
import { ContentSheet } from "@/components/product/ContentSheet";
import { Skeleton } from "@/components/ui/Skeleton";
import { ErrorState } from "@/components/ui/States";

type PageState =
  | { kind: "loading" }
  | { kind: "error" }
  | { kind: "ready"; contents: Content[] };

export default function ContentsPage() {
  const { user } = useAuth();
  const [state, setState] = useState<PageState>({ kind: "loading" });
  const [myRole, setMyRole] = useState<string | undefined>(undefined);
  const [sheetOpen, setSheetOpen] = useState(false);
  const [activeContentId, setActiveContentId] = useState<number | null>(null);

  function load() {
    // recupere tous les contenus en une fois, les colonnes sont filtrees
    // cote client ; limite connue : au dela de 20 contenus par statut,
    // seule la premiere page remonte (pagination kanban prevue en v2)
    contentsApi
      .list()
      .then((result) => setState({ kind: "ready", contents: result.data }))
      .catch(() => setState({ kind: "error" }));
  }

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
        // transition refusee par le serveur malgre le filtrage cote
        // client (ex: role change entre temps), rechargement silencieux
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

  if (state.kind === "loading") {
    return (
      <div className="flex gap-3">
        <Skeleton className="h-96 w-60" />
        <Skeleton className="h-96 w-60" />
        <Skeleton className="h-96 w-60" />
      </div>
    );
  }

  if (state.kind === "error") {
    return <ErrorState message="Impossible de charger les contenus. Reessayez dans un instant." />;
  }

  return (
    <div>
      <div className="mb-6 flex items-center justify-between">
        <h1 className="text-xl font-medium text-ink">Contenus</h1>
        <button
          type="button"
          onClick={openCreate}
          className="flex items-center gap-1.5 rounded-md bg-indigo px-3 py-2 text-sm font-medium text-white hover:bg-indigo-dark"
        >
          <Plus size={16} aria-hidden="true" />
          Nouveau
        </button>
      </div>

      <div className="flex gap-3 overflow-x-auto pb-4">
        {WORKFLOW_STATUSES.map((status) => {
          const columnContents = state.contents.filter((c) => c.status === status);

          return (
            <div
              key={status}
              style={{ width: "var(--kanban-column-width, 15.5rem)" }}
              className="shrink-0"
            >
              <div className="mb-2 flex items-center justify-between px-1">
                <span className="text-xs font-medium text-text-muted">
                  {STATUS_LABELS[status]}
                </span>
                <span className="text-xs text-text-muted">{columnContents.length}</span>
              </div>

              <div className="flex flex-col gap-2">
                {columnContents.length === 0 && (
                  <p className="px-1 text-xs text-text-muted">Rien ici</p>
                )}

                {columnContents.map((content) => (
                  <ContentCard
                    key={content.id}
                    content={content}
                    myRole={myRole}
                    onOpen={() => openContent(content.id)}
                    onMove={(to) => handleMove(content, to)}
                  />
                ))}
              </div>
            </div>
          );
        })}
      </div>

      <ContentSheet
        isOpen={sheetOpen}
        onClose={() => setSheetOpen(false)}
        onSaved={() => {
          setSheetOpen(false);
          load();
        }}
        contentId={activeContentId}
        myRole={myRole}
        myUserId={user?.id}
      />
    </div>
  );
}
