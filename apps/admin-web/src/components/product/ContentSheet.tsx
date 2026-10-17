"use client";

import { useEffect, useState } from "react";
import type { JSONContent } from "@tiptap/react";
import { Sheet } from "@/components/ui/Sheet";
import { ContentEditor } from "@/components/product/ContentEditor";
import { StatusBadge } from "@/components/ui/StatusBadge";
import { Button } from "@/components/ui/Button";
import { FormField } from "@/components/ui/FormField";
import { Skeleton } from "@/components/ui/Skeleton";
import {
  contentsApi,
  type Content,
  type WorkflowAction,
  ApiError,
} from "@/lib/api-client";
import { getAllowedTransitions, STATUS_LABELS } from "@/lib/content-workflow";

interface ContentSheetProps {
  isOpen: boolean;
  onClose: () => void;
  onSaved: () => void;
  contentId: number | null; // null = mode creation
  myRole: string | undefined;
  myUserId: number | undefined;
}

function slugify(value: string): string {
  return value
    .toLowerCase()
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "")
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-+|-+$/g, "");
}

export function ContentSheet({
  isOpen,
  onClose,
  onSaved,
  contentId,
  myRole,
  myUserId,
}: ContentSheetProps) {
  const isCreateMode = contentId === null;

  const [content, setContent] = useState<Content | null>(null);
  const [history, setHistory] = useState<WorkflowAction[]>([]);
  const [loading, setLoading] = useState(!isCreateMode);
  const [title, setTitle] = useState("");
  const [slug, setSlug] = useState("");
  const [slugEdited, setSlugEdited] = useState(false);
  const [excerpt, setExcerpt] = useState("");
  const [editorContent, setEditorContent] = useState<JSONContent | null>(null);
  const [comment, setComment] = useState("");
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    if (!isOpen) return;

    let cancelled = false;

    Promise.resolve().then(() => {
      if (cancelled) return;

      if (isCreateMode) {
        setTitle("");
        setSlug("");
        setSlugEdited(false);
        setExcerpt("");
        setContent(null);
        setHistory([]);
        setLoading(false);
        return;
      }

      setLoading(true);
      Promise.all([contentsApi.get(contentId), contentsApi.workflowHistory(contentId)])
        .then(([contentResult, historyResult]) => {
          if (cancelled) return;
          setContent(contentResult.data);
          setTitle(contentResult.data.title);
          setSlug(contentResult.data.slug);
          setExcerpt(contentResult.data.excerpt ?? "");
          setEditorContent((contentResult.data.content as JSONContent) ?? null);
          setHistory(historyResult.data);
        })
        .finally(() => {
          if (!cancelled) setLoading(false);
        });
    });

    return () => {
      cancelled = true;
    };
  }, [isOpen, isCreateMode, contentId]);

  // un author ne peut modifier que son propre brouillon ou un contenu a
  // qui des modifications ont ete demandees, reflet de contentpolicy
  const canEdit =
    myRole === "editor" ||
    myRole === "organization_admin" ||
    (myRole === "author" &&
      content?.author?.id === myUserId &&
      (content?.status === "draft" || content?.status === "changes_requested"));

  async function handleCreate() {
    setSaving(true);
    setError(null);

    try {
      await contentsApi.create({ type: "article", title, slug, excerpt });
      onSaved();
    } catch (err) {
      setError(err instanceof ApiError ? err.message : "Une erreur est survenue.");
    } finally {
      setSaving(false);
    }
  }

  async function handleSave() {
    if (!content) return;
    setSaving(true);
    setError(null);

    try {
      await contentsApi.update(content.id, { title, slug, excerpt, content: editorContent });
      onSaved();
    } catch (err) {
      setError(err instanceof ApiError ? err.message : "Une erreur est survenue.");
    } finally {
      setSaving(false);
    }
  }

  async function handleTransition(to: string) {
    if (!content) return;
    setSaving(true);
    setError(null);

    try {
      await contentsApi.transition(content.id, to, comment || undefined);
      setComment("");
      onSaved();
    } catch (err) {
      setError(err instanceof ApiError ? err.message : "Une erreur est survenue.");
    } finally {
      setSaving(false);
    }
  }

  const allowedTransitions = content ? getAllowedTransitions(content.status, myRole) : [];

  return (
    <Sheet
      title={isCreateMode ? "Nouveau contenu" : title || "Contenu"}
      isOpen={isOpen}
      onClose={onClose}
    >
      {loading ? (
        <div className="space-y-3">
          <Skeleton className="h-8 w-2/3" />
          <Skeleton className="h-40" />
        </div>
      ) : (
        <div className="space-y-5">
          {content && (
            <div className="flex items-center justify-between">
              <StatusBadge status={content.status} />
              <span className="text-xs text-text-muted">
                {content.author?.name ? `Par ${content.author.name}` : null}
              </span>
            </div>
          )}

          <FormField id="sheet-title" label="Titre">
            <input
              id="sheet-title"
              value={title}
              disabled={!isCreateMode && !canEdit}
              onChange={(event) => {
                setTitle(event.target.value);
                if (!slugEdited) setSlug(slugify(event.target.value));
              }}
              className="w-full rounded-md border border-border px-3 py-2 text-sm focus:border-indigo focus:outline-none disabled:bg-surface-light disabled:text-text-muted"
            />
          </FormField>

          <FormField id="sheet-slug" label="Adresse (slug)">
            <input
              id="sheet-slug"
              value={slug}
              disabled={!isCreateMode && !canEdit}
              onChange={(event) => {
                setSlug(slugify(event.target.value));
                setSlugEdited(true);
              }}
              className="w-full rounded-md border border-border px-3 py-2 text-sm focus:border-indigo focus:outline-none disabled:bg-surface-light disabled:text-text-muted"
            />
          </FormField>

          <FormField id="sheet-excerpt" label="Resume">
            <textarea
              id="sheet-excerpt"
              rows={2}
              value={excerpt}
              disabled={!isCreateMode && !canEdit}
              onChange={(event) => setExcerpt(event.target.value)}
              className="w-full rounded-md border border-border px-3 py-2 text-sm focus:border-indigo focus:outline-none disabled:bg-surface-light disabled:text-text-muted"
            />
          </FormField>

          {!isCreateMode && (
            <div>
              <span className="mb-1 block text-sm font-medium text-text-slate">Contenu</span>
              <ContentEditor
                initialContent={editorContent}
                onChange={setEditorContent}
                editable={canEdit}
              />
            </div>
          )}

          {error && (
            <p role="alert" className="rounded-md bg-red-50 px-3 py-2 text-sm text-[#9F1D1D]">
              {error}
            </p>
          )}

          {isCreateMode ? (
            <Button onClick={handleCreate} disabled={saving || !title || !slug} className="w-full">
              {saving ? "Creation..." : "Creer le brouillon"}
            </Button>
          ) : (
            canEdit && (
              <Button onClick={handleSave} disabled={saving} className="w-full">
                {saving ? "Enregistrement..." : "Enregistrer"}
              </Button>
            )
          )}

          {!isCreateMode && allowedTransitions.length > 0 && (
            <div className="border-t border-border pt-4">
              <FormField id="sheet-comment" label="Commentaire (facultatif)">
                <textarea
                  id="sheet-comment"
                  rows={2}
                  value={comment}
                  onChange={(event) => setComment(event.target.value)}
                  className="w-full rounded-md border border-border px-3 py-2 text-sm focus:border-indigo focus:outline-none"
                />
              </FormField>

              <div className="mt-3 flex flex-wrap gap-2">
                {allowedTransitions.map((status) => (
                  <Button
                    key={status}
                    variant="secondary"
                    disabled={saving}
                    onClick={() => handleTransition(status)}
                  >
                    {STATUS_LABELS[status]}
                  </Button>
                ))}
              </div>
            </div>
          )}

          {!isCreateMode && history.length > 0 && (
            <div className="border-t border-border pt-4">
              <h3 className="mb-2 text-sm font-medium text-ink">Historique</h3>
              <ul className="space-y-2.5">
                {history.map((action) => (
                  <li key={action.id} className="text-xs text-text-muted">
                    <span className="font-medium text-text-slate">{action.user?.name}</span>
                    {" -> "}
                    {STATUS_LABELS[action.to_status] ?? action.to_status}
                    {action.comment && (
                      <p className="mt-0.5 text-text-slate">{action.comment}</p>
                    )}
                  </li>
                ))}
              </ul>
            </div>
          )}
        </div>
      )}
    </Sheet>
  );
}
