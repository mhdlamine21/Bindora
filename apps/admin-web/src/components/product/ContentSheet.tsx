"use client";

import { useEffect, useState } from "react";
import type { JSONContent } from "@tiptap/react";
import {
  FileText,
  Sliders,
  History,
  ExternalLink,
  CheckCircle2,
  ArrowRight,
  User,
  Calendar,
} from "lucide-react";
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
import { cn } from "@/lib/utils";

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

  const [activeTab, setActiveTab] = useState<"editor" | "settings" | "history">("editor");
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
  const [saveSuccess, setSaveSuccess] = useState(false);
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
        setActiveTab("editor");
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
    setSaveSuccess(false);

    try {
      await contentsApi.update(content.id, { title, slug, excerpt, content: editorContent });
      setSaveSuccess(true);
      setTimeout(() => setSaveSuccess(false), 3000);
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
      title={isCreateMode ? "Nouvel article" : title || "Édition du contenu"}
      isOpen={isOpen}
      onClose={onClose}
      defaultExpanded={!isCreateMode}
    >
      {loading ? (
        <div className="space-y-4 py-4">
          <Skeleton className="h-10 w-3/4 rounded-lg" />
          <Skeleton className="h-6 w-1/2 rounded-md" />
          <Skeleton className="h-64 w-full rounded-xl" />
        </div>
      ) : (
        <div className="flex flex-col space-y-6">
          {/* Entête avec statut, auteur et onglets de navigation style WordPress Gutenberg */}
          <div className="border-b border-slate-200 pb-3">
            {!isCreateMode && content && (
              <div className="mb-4 flex flex-wrap items-center justify-between gap-3 bg-slate-50 p-3 rounded-xl border border-slate-200/80">
                <div className="flex items-center gap-3">
                  <StatusBadge status={content.status} />
                  {content.author && (
                    <span className="flex items-center gap-1.5 text-xs text-slate-600">
                      <User size={13} className="text-slate-400" />
                      <span>{content.author.name}</span>
                    </span>
                  )}
                  {content.updated_at && (
                    <span className="flex items-center gap-1.5 text-xs text-slate-400">
                      <Calendar size={13} />
                      <span>{new Date(content.updated_at).toLocaleDateString("fr-FR")}</span>
                    </span>
                  )}
                </div>

                {content.status === "published" && (
                  <a
                    href={`${process.env.NEXT_PUBLIC_PUBLIC_URL ?? "http://localhost:3001"}/articles/${content.slug}`}
                    target="_blank"
                    rel="noreferrer"
                    className="inline-flex items-center gap-1 text-xs font-medium text-slate-700 hover:text-slate-900 dark:text-slate-300 dark:hover:text-white bg-white dark:bg-slate-800 px-2.5 py-1 rounded-md border border-slate-200 dark:border-slate-700 shadow-2xs hover:bg-slate-50 dark:hover:bg-slate-700"
                  >
                    <span>Voir l article en ligne</span>
                    <ExternalLink size={12} />
                  </a>
                )}
              </div>
            )}

            {!isCreateMode && (
              <div className="flex items-center gap-2 border-b border-slate-200 dark:border-slate-800 -mb-3">
                <button
                  type="button"
                  onClick={() => setActiveTab("editor")}
                  className={cn(
                    "flex items-center gap-2 px-4 py-2.5 text-xs font-semibold border-b-2 transition-all cursor-pointer",
                    activeTab === "editor"
                      ? "border-slate-900 text-slate-900 dark:border-white dark:text-white bg-slate-100/70 dark:bg-slate-800/60 rounded-t-lg"
                      : "border-transparent text-slate-500 hover:text-slate-900 dark:text-slate-400 dark:hover:text-white hover:bg-slate-50 dark:hover:bg-slate-850"
                  )}
                >
                  <FileText size={15} />
                  <span>Rédaction & Bloc</span>
                </button>
                <button
                  type="button"
                  onClick={() => setActiveTab("settings")}
                  className={cn(
                    "flex items-center gap-2 px-4 py-2.5 text-xs font-semibold border-b-2 transition-all cursor-pointer",
                    activeTab === "settings"
                      ? "border-slate-900 text-slate-900 dark:border-white dark:text-white bg-slate-100/70 dark:bg-slate-800/60 rounded-t-lg"
                      : "border-transparent text-slate-500 hover:text-slate-900 dark:text-slate-400 dark:hover:text-white hover:bg-slate-50 dark:hover:bg-slate-850"
                  )}
                >
                  <Sliders size={15} />
                  <span>Paramètres & SEO</span>
                </button>
                <button
                  type="button"
                  onClick={() => setActiveTab("history")}
                  className={cn(
                    "flex items-center gap-2 px-4 py-2.5 text-xs font-semibold border-b-2 transition-all cursor-pointer",
                    activeTab === "history"
                      ? "border-slate-900 text-slate-900 dark:border-white dark:text-white bg-slate-100/70 dark:bg-slate-800/60 rounded-t-lg"
                      : "border-transparent text-slate-500 hover:text-slate-900 dark:text-slate-400 dark:hover:text-white hover:bg-slate-50 dark:hover:bg-slate-850"
                  )}
                >
                  <History size={15} />
                  <span>Workflow & Historique ({history.length})</span>
                </button>
              </div>
            )}
          </div>

          {/* Onglet 1 : Rédaction (Canvas principal) */}
          {(isCreateMode || activeTab === "editor") && (
            <div className="space-y-5">
              <FormField id="sheet-title" label="Titre de l article">
                <input
                  id="sheet-title"
                  value={title}
                  placeholder="Ex : Lancement de la nouvelle session 2027..."
                  disabled={!isCreateMode && !canEdit}
                  onChange={(event) => {
                    setTitle(event.target.value);
                    if (!slugEdited) setSlug(slugify(event.target.value));
                  }}
                  className="w-full rounded-xl border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-950 px-4 py-2.5 text-base font-medium text-slate-900 dark:text-slate-100 placeholder:text-slate-400 dark:placeholder:text-slate-500 focus:border-slate-900 dark:focus:border-white focus:ring-1 focus:ring-slate-900/10 dark:focus:ring-white/10 focus:outline-none disabled:bg-slate-50 dark:disabled:bg-slate-900 disabled:text-slate-500 shadow-2xs"
                />
              </FormField>

              <div className="rounded-lg bg-slate-50 dark:bg-slate-950/60 p-2.5 border border-slate-200/80 dark:border-slate-800 text-xs text-slate-600 dark:text-slate-400 flex items-center justify-between">
                <span className="font-mono text-slate-500 dark:text-slate-400 truncate">
                  Lien permanent : <span className="text-slate-900 dark:text-white font-medium">/articles/{slug || "slug-automatique"}</span>
                </span>
                <span className="text-2xs text-slate-400 dark:text-slate-500">Modifiable dans Paramètres</span>
              </div>

              <FormField id="sheet-excerpt" label="Résumé (Chapeau éditorial)">
                <textarea
                  id="sheet-excerpt"
                  rows={2}
                  value={excerpt}
                  placeholder="Un résumé concis pour accrocher les lecteurs..."
                  disabled={!isCreateMode && !canEdit}
                  onChange={(event) => setExcerpt(event.target.value)}
                  className="w-full rounded-xl border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-950 px-4 py-2 text-sm text-slate-800 dark:text-slate-200 placeholder:text-slate-400 dark:placeholder:text-slate-500 focus:border-slate-900 dark:focus:border-white focus:ring-1 focus:ring-slate-900/10 dark:focus:ring-white/10 focus:outline-none disabled:bg-slate-50 dark:disabled:bg-slate-900 disabled:text-slate-500 shadow-2xs resize-y"
                />
              </FormField>

              {!isCreateMode && (
                <div>
                  <div className="mb-2 flex items-center justify-between">
                    <label className="text-sm font-semibold text-slate-800 dark:text-slate-200 flex items-center gap-1.5">
                      <FileText size={14} className="text-slate-600 dark:text-slate-400" />
                      <span>Corps de l article (Éditeur de blocs)</span>
                    </label>
                    <span className="text-xs text-slate-400 dark:text-slate-500">Markdown & Tiptap</span>
                  </div>
                  <ContentEditor
                    initialContent={editorContent}
                    onChange={setEditorContent}
                    editable={canEdit}
                  />
                </div>
              )}
            </div>
          )}

          {/* Onglet 2 : Paramètres & SEO */}
          {!isCreateMode && activeTab === "settings" && (
            <div className="space-y-5">
              <div className="rounded-xl border border-slate-200 bg-white p-5 space-y-4 shadow-2xs">
                <h3 className="text-sm font-semibold text-slate-900 border-b border-slate-100 pb-2">
                  Permalien & URL publique
                </h3>
                <FormField id="sheet-slug" label="Slug URL personnalisé">
                  <input
                    id="sheet-slug"
                    value={slug}
                    disabled={!canEdit}
                    onChange={(event) => {
                      setSlug(slugify(event.target.value));
                      setSlugEdited(true);
                    }}
                    className="w-full font-mono rounded-lg border border-slate-300 px-3 py-2 text-xs text-slate-800 focus:border-indigo-600 focus:outline-none disabled:bg-slate-50 shadow-2xs"
                  />
                </FormField>
                <p className="text-xs text-slate-500">
                  L adresse finale sur le portail public sera :{" "}
                  <code className="text-indigo-600 bg-indigo-50 px-1 py-0.5 rounded">
                    http://localhost:3001/articles/{slug}
                  </code>
                </p>
              </div>

              <div className="rounded-xl border border-slate-200 bg-white p-5 space-y-3 shadow-2xs">
                <h3 className="text-sm font-semibold text-slate-900 border-b border-slate-100 pb-2">
                  Aperçu dans les moteurs de recherche (Google / SEO)
                </h3>
                <div className="rounded-lg border border-slate-200 bg-slate-50/50 p-4 font-sans">
                  <p className="text-xs text-slate-600 truncate">
                    bindora.test › articles › {slug || "slug"}
                  </p>
                  <p className="text-base text-indigo-700 hover:underline font-medium cursor-pointer truncate mt-0.5">
                    {title || "Titre de l article"}
                  </p>
                  <p className="text-xs text-slate-600 mt-1 line-clamp-2">
                    {excerpt || "Aucun résumé renseigné pour cet article. Le premier paragraphe sera extrait par défaut."}
                  </p>
                </div>
              </div>
            </div>
          )}

          {/* Onglet 3 : Workflow & Historique */}
          {!isCreateMode && activeTab === "history" && (
            <div className="space-y-6">
              {/* Actions de transition autorisées */}
              {allowedTransitions.length > 0 && (
                <div className="rounded-xl border border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-slate-900/60 p-5 space-y-4">
                  <h3 className="text-sm font-semibold text-slate-900 dark:text-white flex items-center gap-2">
                    <ArrowRight size={16} className="text-slate-600 dark:text-slate-400" />
                    <span>Faire progresser le workflow éditorial</span>
                  </h3>

                  <FormField id="sheet-comment" label="Note / Commentaire pour l équipe (optionnel)">
                    <textarea
                      id="sheet-comment"
                      rows={2}
                      value={comment}
                      placeholder="Indiquez les remarques ou corrections..."
                      onChange={(event) => setComment(event.target.value)}
                      className="w-full rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-800 text-slate-900 dark:text-white px-3 py-2 text-xs focus:border-slate-900 dark:focus:border-white focus:outline-none shadow-2xs"
                    />
                  </FormField>

                  <div className="flex flex-wrap gap-2 pt-1">
                    {allowedTransitions.map((status) => (
                      <Button
                        key={status}
                        variant="primary"
                        disabled={saving}
                        onClick={() => handleTransition(status)}
                        className="text-xs"
                      >
                        Passer à : {STATUS_LABELS[status] ?? status}
                      </Button>
                    ))}
                  </div>
                </div>
              )}

              {/* Historique des étapes */}
              <div className="rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-5 space-y-3">
                <h3 className="text-sm font-semibold text-slate-900 dark:text-white border-b border-slate-100 dark:border-slate-800 pb-2">
                  Chronologie des révisions
                </h3>
                {history.length === 0 ? (
                  <p className="text-xs text-slate-500 dark:text-slate-400 py-2">Aucun événement de workflow pour le moment.</p>
                ) : (
                  <div className="relative pl-6 space-y-4 before:absolute before:left-2.5 before:top-2 before:bottom-2 before:w-0.5 before:bg-slate-200 dark:before:bg-slate-800">
                    {history.map((action) => (
                      <div key={action.id} className="relative group">
                        <div className="absolute -left-6 top-1 h-3.5 w-3.5 rounded-full border-2 border-white dark:border-slate-900 bg-slate-900 dark:bg-white shadow-2xs" />
                        <div className="rounded-lg border border-slate-200/80 dark:border-slate-800 bg-slate-50/50 dark:bg-slate-950/60 p-3">
                          <div className="flex items-center justify-between text-xs">
                            <span className="font-semibold text-slate-900 dark:text-white">
                              {action.user?.name ?? "Utilisateur"}
                            </span>
                            <span className="text-slate-400 dark:text-slate-500 text-2xs">
                              {new Date(action.created_at).toLocaleString("fr-FR")}
                            </span>
                          </div>
                          <p className="text-xs text-slate-700 dark:text-slate-300 mt-1">
                            A changé le statut vers{" "}
                            <span className="font-semibold text-slate-900 dark:text-white">
                              {STATUS_LABELS[action.to_status] ?? action.to_status}
                            </span>
                          </p>
                          {action.comment && (
                            <p className="mt-2 rounded bg-white dark:bg-slate-800 p-2 text-xs text-slate-600 dark:text-slate-300 border border-slate-200/60 dark:border-slate-700/60 italic">
                              « {action.comment} »
                            </p>
                          )}
                        </div>
                      </div>
                    ))}
                  </div>
                )}
              </div>
            </div>
          )}

          {/* Messages de retour d'erreur ou succès */}
          {error && (
            <p role="alert" className="rounded-xl bg-red-50 border border-red-200 p-3 text-xs font-medium text-red-700">
              {error}
            </p>
          )}

          {saveSuccess && (
            <div className="flex items-center gap-2 rounded-xl bg-emerald-50 border border-emerald-200 p-3 text-xs font-medium text-emerald-800">
              <CheckCircle2 size={16} className="text-emerald-600" />
              <span>Modifications enregistrées avec succès !</span>
            </div>
          )}

          {/* Boutons d'action en pied de formulaire */}
          <div className="pt-2 border-t border-slate-200 dark:border-slate-800 flex items-center justify-between">
            <span className="text-xs text-slate-500">
              {saving ? "Synchronisation..." : ""}
            </span>

            <div className="flex items-center gap-2">
              <Button variant="secondary" onClick={onClose} disabled={saving} className="text-xs">
                Fermer
              </Button>

              {isCreateMode ? (
                <Button onClick={handleCreate} disabled={saving || !title || !slug} className="text-xs">
                  {saving ? "Creation..." : "Creer le brouillon"}
                </Button>
              ) : (
                canEdit && (
                  <Button onClick={handleSave} disabled={saving} className="text-xs">
                    {saving ? "Enregistrement..." : "Enregistrer les modifications"}
                  </Button>
                )
              )}
            </div>
          </div>
        </div>
      )}
    </Sheet>
  );
}
