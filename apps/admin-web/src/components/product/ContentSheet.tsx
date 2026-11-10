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
  Tag,
  FolderOpen,
  Image as ImageIcon,
  Trash2,
  Plus,
} from "lucide-react";
import { Sheet } from "@/components/ui/Sheet";
import { ContentEditor } from "@/components/product/ContentEditor";
import { StatusBadge } from "@/components/ui/StatusBadge";
import { Button } from "@/components/ui/Button";
import { FormField } from "@/components/ui/FormField";
import { Skeleton } from "@/components/ui/Skeleton";
import {
  contentsApi,
  categoriesApi,
  tagsApi,
  mediaApi,
  getPublicSiteUrl,
  type Content,
  type WorkflowAction,
  type CategoryItem,
  type TagItem,
  type MediaAsset,
  ApiError,
} from "@/lib/api-client";
import { useAuth } from "@/lib/auth-context";
import { useTheme } from "@/lib/theme-context";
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
  const { user } = useAuth();
  const { resolvedTheme } = useTheme();
  const isCreateMode = contentId === null;

  const [activeTab, setActiveTab] = useState<"editor" | "settings" | "history">("editor");
  const [content, setContent] = useState<Content | null>(null);
  const [history, setHistory] = useState<WorkflowAction[]>([]);
  const [loading, setLoading] = useState(!isCreateMode);

  const [contentType, setContentType] = useState("article");
  const [title, setTitle] = useState("");
  const [slug, setSlug] = useState("");
  const [slugEdited, setSlugEdited] = useState(false);
  const [excerpt, setExcerpt] = useState("");
  const [editorContent, setEditorContent] = useState<JSONContent | null>(null);
  const [categoryId, setCategoryId] = useState<number | null>(null);
  const [selectedTagIds, setSelectedTagIds] = useState<number[]>([]);
  const [coverImagePath, setCoverImagePath] = useState("");
  const [seoTitle, setSeoTitle] = useState("");
  const [seoDescription, setSeoDescription] = useState("");

  const [categories, setCategories] = useState<CategoryItem[]>([]);
  const [tags, setTags] = useState<TagItem[]>([]);
  const [publicMedia, setPublicMedia] = useState<MediaAsset[]>([]);
  const [newCategoryName, setNewCategoryName] = useState("");
  const [newTagName, setNewTagName] = useState("");

  const [comment, setComment] = useState("");
  const [saving, setSaving] = useState(false);
  const [saveSuccess, setSaveSuccess] = useState(false);
  const [confirmDelete, setConfirmDelete] = useState(false);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    if (!isOpen) return;

    let cancelled = false;

    Promise.all([
      categoriesApi.list().catch(() => ({ data: [] as CategoryItem[] })),
      tagsApi.list().catch(() => ({ data: [] as TagItem[] })),
      mediaApi.list().catch(() => ({ data: [] as MediaAsset[] })),
    ]).then(([catRes, tagRes, mediaRes]) => {
      if (cancelled) return;
      setCategories(catRes.data);
      setTags(tagRes.data);
      setPublicMedia(mediaRes.data.filter((m) => m.visibility === "public" && m.mime_type.startsWith("image/")));
    });

    Promise.resolve().then(() => {
      if (cancelled) return;

      if (isCreateMode) {
        setContentType("article");
        setTitle("");
        setSlug("");
        setSlugEdited(false);
        setExcerpt("");
        setEditorContent(null);
        setCategoryId(null);
        setSelectedTagIds([]);
        setCoverImagePath("");
        setSeoTitle("");
        setSeoDescription("");
        setContent(null);
        setHistory([]);
        setConfirmDelete(false);
        setLoading(false);
        setActiveTab("editor");
        return;
      }

      setLoading(true);
      setConfirmDelete(false);
      Promise.all([contentsApi.get(contentId), contentsApi.workflowHistory(contentId)])
        .then(([contentResult, historyResult]) => {
          if (cancelled) return;
          const item = contentResult.data;
          setContent(item);
          setContentType(item.type || "article");
          setTitle(item.title);
          setSlug(item.slug);
          setExcerpt(item.excerpt ?? "");
          setEditorContent((item.content as JSONContent) ?? null);
          setCategoryId(item.category?.id ?? null);
          setSelectedTagIds(item.tags ? item.tags.map((t) => t.id) : []);
          setCoverImagePath(item.cover_image_path ?? "");
          setSeoTitle(item.seo_title ?? "");
          setSeoDescription(item.seo_description ?? "");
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
    isCreateMode ||
    myRole === "editor" ||
    myRole === "organization_admin" ||
    (myRole === "author" &&
      content?.author?.id === myUserId &&
      (content?.status === "draft" || content?.status === "changes_requested"));

  const canDelete =
    !isCreateMode &&
    (myRole === "organization_admin" ||
      myRole === "editor" ||
      (myRole === "author" && content?.author?.id === myUserId && content?.status === "draft"));

  async function handleQuickAddCategory() {
    if (!newCategoryName.trim()) return;
    try {
      const res = await categoriesApi.create({ name: newCategoryName.trim() });
      setCategories((prev) => [...prev, res.data]);
      setCategoryId(res.data.id);
      setNewCategoryName("");
    } catch (err) {
      setError(err instanceof ApiError ? err.message : "Impossible de creer la categorie.");
    }
  }

  async function handleQuickAddTag() {
    if (!newTagName.trim()) return;
    try {
      const res = await tagsApi.create({ name: newTagName.trim() });
      setTags((prev) => [...prev, res.data]);
      setSelectedTagIds((prev) => (prev.includes(res.data.id) ? prev : [...prev, res.data.id]));
      setNewTagName("");
    } catch (err) {
      setError(err instanceof ApiError ? err.message : "Impossible de creer le tag.");
    }
  }

  function toggleTag(tagId: number) {
    setSelectedTagIds((prev) =>
      prev.includes(tagId) ? prev.filter((id) => id !== tagId) : [...prev, tagId]
    );
  }

  async function handleCreate() {
    setSaving(true);
    setError(null);

    try {
      await contentsApi.create({
        type: contentType,
        title,
        slug,
        excerpt: excerpt || undefined,
        content: editorContent ?? undefined,
        category_id: categoryId,
        tags: selectedTagIds.length > 0 ? selectedTagIds : undefined,
        cover_image_path: coverImagePath.trim() || null,
        seo_title: seoTitle.trim() || null,
        seo_description: seoDescription.trim() || null,
      });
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
      await contentsApi.update(content.id, {
        type: contentType,
        title,
        slug,
        excerpt,
        content: editorContent,
        category_id: categoryId,
        tags: selectedTagIds,
        cover_image_path: coverImagePath.trim() || null,
        seo_title: seoTitle.trim() || null,
        seo_description: seoDescription.trim() || null,
      });
      setSaveSuccess(true);
      setTimeout(() => setSaveSuccess(false), 3000);
      onSaved();
    } catch (err) {
      setError(err instanceof ApiError ? err.message : "Une erreur est survenue.");
    } finally {
      setSaving(false);
    }
  }

  async function handleDeleteContent() {
    if (!content) return;
    setSaving(true);
    setError(null);

    try {
      await contentsApi.delete(content.id);
      onSaved();
    } catch (err) {
      setError(err instanceof ApiError ? err.message : "Impossible de supprimer ce contenu.");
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
  const activeOrgSlug = user?.active_organization?.slug;
  const articlePublicUrl = getPublicSiteUrl(activeOrgSlug, `/articles/${slug || "slug"}`, resolvedTheme);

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
          <div className="border-b border-slate-200 dark:border-slate-800 pb-3">
            {!isCreateMode && content && (
              <div className="mb-4 flex flex-wrap items-center justify-between gap-3 bg-slate-50 dark:bg-slate-900/60 p-3 rounded-xl border border-slate-200/80 dark:border-slate-800">
                <div className="flex items-center gap-3">
                  <StatusBadge status={content.status} />
                  {content.author && (
                    <span className="flex items-center gap-1.5 text-xs text-slate-600 dark:text-slate-300">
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
                    href={getPublicSiteUrl(activeOrgSlug, `/articles/${content.slug}`, resolvedTheme)}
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
                <span>Taxonomies & SEO</span>
              </button>
              {!isCreateMode && (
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
              )}
            </div>
          </div>

          {/* Onglet 1 : Rédaction (Canvas principal) */}
          {activeTab === "editor" && (
            <div className="space-y-5">
              <div className="grid gap-4 sm:grid-cols-4">
                <div className="sm:col-span-3">
                  <FormField id="sheet-title" label="Titre de l article">
                    <input
                      id="sheet-title"
                      value={title}
                      placeholder="Ex : Architecture multi-tenant Laravel & Next.js..."
                      disabled={!canEdit}
                      onChange={(event) => {
                        setTitle(event.target.value);
                        if (!slugEdited) setSlug(slugify(event.target.value));
                      }}
                      className="w-full rounded-xl border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-950 px-4 py-2.5 text-base font-medium text-slate-900 dark:text-slate-100 placeholder:text-slate-400 dark:placeholder:text-slate-500 focus:border-slate-900 dark:focus:border-white focus:ring-1 focus:ring-slate-900/10 dark:focus:ring-white/10 focus:outline-none disabled:bg-slate-50 dark:disabled:bg-slate-900 disabled:text-slate-500 shadow-2xs"
                    />
                  </FormField>
                </div>

                <div>
                  <FormField id="sheet-type" label="Format">
                    <select
                      id="sheet-type"
                      value={contentType}
                      disabled={!canEdit}
                      onChange={(e) => setContentType(e.target.value)}
                      className="w-full rounded-xl border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-950 px-3 py-2.5 text-sm font-medium text-slate-900 dark:text-slate-100 focus:border-slate-900 dark:focus:border-white focus:outline-none disabled:bg-slate-50 shadow-2xs"
                    >
                      <option value="article">Article de blog</option>
                      <option value="page">Page statique</option>
                      <option value="annonce">Annonce</option>
                      <option value="evenement">Événement</option>
                    </select>
                  </FormField>
                </div>
              </div>

              <div className="rounded-lg bg-slate-50 dark:bg-slate-950/60 p-2.5 border border-slate-200/80 dark:border-slate-800 text-xs text-slate-600 dark:text-slate-400 flex items-center justify-between">
                <span className="font-mono text-slate-500 dark:text-slate-400 truncate">
                  Lien permanent : <span className="text-slate-900 dark:text-white font-medium">/articles/{slug || "slug-automatique"}</span>
                </span>
                <button
                  type="button"
                  onClick={() => setActiveTab("settings")}
                  className="text-2xs text-indigo-600 dark:text-indigo-400 hover:underline cursor-pointer"
                >
                  Catégorie, Tags & SEO
                </button>
              </div>

              <FormField id="sheet-excerpt" label="Résumé (Chapeau éditorial)">
                <textarea
                  id="sheet-excerpt"
                  rows={2}
                  value={excerpt}
                  placeholder="Un résumé concis pour accrocher les lecteurs..."
                  disabled={!canEdit}
                  onChange={(event) => setExcerpt(event.target.value)}
                  className="w-full rounded-xl border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-950 px-4 py-2 text-sm text-slate-800 dark:text-slate-200 placeholder:text-slate-400 dark:placeholder:text-slate-500 focus:border-slate-900 dark:focus:border-white focus:ring-1 focus:ring-slate-900/10 dark:focus:ring-white/10 focus:outline-none disabled:bg-slate-50 dark:disabled:bg-slate-900 disabled:text-slate-500 shadow-2xs resize-y"
                />
              </FormField>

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
            </div>
          )}

          {/* Onglet 2 : Taxonomies, Couverture & SEO */}
          {activeTab === "settings" && (
            <div className="space-y-5">
              {/* Catégorie & Tags */}
              <div className="rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-5 space-y-4 shadow-2xs">
                <h3 className="text-sm font-semibold text-slate-900 dark:text-white border-b border-slate-100 dark:border-slate-800 pb-2 flex items-center gap-2">
                  <FolderOpen size={15} className="text-indigo-600 dark:text-indigo-400" />
                  <span>Catégorie & Tags (Taxonomie Blog / CodeZoneSN)</span>
                </h3>

                <div className="grid gap-4 sm:grid-cols-2">
                  <div>
                    <label htmlFor="sheet-category" className="block text-xs font-semibold text-slate-700 dark:text-slate-300 mb-1.5">
                      Catégorie principale
                    </label>
                    <select
                      id="sheet-category"
                      disabled={!canEdit}
                      value={categoryId ?? ""}
                      onChange={(e) => setCategoryId(e.target.value ? Number(e.target.value) : null)}
                      className="w-full rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-950 px-3 py-2 text-xs text-slate-800 dark:text-slate-200 focus:border-slate-900 focus:outline-none"
                    >
                      <option value="">Aucune catégorie</option>
                      {categories.map((cat) => (
                        <option key={cat.id} value={cat.id}>
                          {cat.name}
                        </option>
                      ))}
                    </select>
                  </div>

                  {canEdit && (
                    <div>
                      <label className="block text-xs font-semibold text-slate-700 dark:text-slate-300 mb-1.5">
                        Créer une catégorie rapide
                      </label>
                      <div className="flex gap-2">
                        <input
                          type="text"
                          value={newCategoryName}
                          onChange={(e) => setNewCategoryName(e.target.value)}
                          placeholder="Ex : DevOps, Tutoriels..."
                          className="flex-1 rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-950 px-3 py-1.5 text-xs text-slate-800 dark:text-slate-200 focus:outline-none"
                        />
                        <button
                          type="button"
                          onClick={handleQuickAddCategory}
                          className="inline-flex items-center gap-1 rounded-lg bg-slate-900 dark:bg-white text-white dark:text-slate-900 px-3 py-1.5 text-xs font-semibold cursor-pointer"
                        >
                          <Plus size={12} />
                          <span>Ajouter</span>
                        </button>
                      </div>
                    </div>
                  )}
                </div>

                {/* Tags */}
                <div className="pt-2 border-t border-slate-100 dark:border-slate-800">
                  <label className="block text-xs font-semibold text-slate-700 dark:text-slate-300 mb-2 flex items-center gap-1.5">
                    <Tag size={13} className="text-slate-400" />
                    <span>Tags associés</span>
                  </label>

                  {tags.length === 0 ? (
                    <p className="text-xs text-slate-400 mb-2">Aucun tag créé pour le moment.</p>
                  ) : (
                    <div className="flex flex-wrap gap-1.5 mb-3">
                      {tags.map((tag) => {
                        const selected = selectedTagIds.includes(tag.id);
                        return (
                          <button
                            key={tag.id}
                            type="button"
                            disabled={!canEdit}
                            onClick={() => toggleTag(tag.id)}
                            className={cn(
                              "px-2.5 py-1 rounded-full text-xs font-medium border transition-colors cursor-pointer",
                              selected
                                ? "bg-indigo-600 text-white border-indigo-600"
                                : "bg-slate-50 dark:bg-slate-950 text-slate-600 dark:text-slate-300 border-slate-200 dark:border-slate-800 hover:border-slate-400"
                            )}
                          >
                            #{tag.name}
                          </button>
                        );
                      })}
                    </div>
                  )}

                  {canEdit && (
                    <div className="flex gap-2 max-w-sm">
                      <input
                        type="text"
                        value={newTagName}
                        onChange={(e) => setNewTagName(e.target.value)}
                        placeholder="Nouveau tag (ex : Laravel, NextJS)..."
                        className="flex-1 rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-950 px-3 py-1.5 text-xs text-slate-800 dark:text-slate-200 focus:outline-none"
                      />
                      <button
                        type="button"
                        onClick={handleQuickAddTag}
                        className="inline-flex items-center gap-1 rounded-lg border border-slate-300 dark:border-slate-700 px-3 py-1.5 text-xs font-semibold text-slate-700 dark:text-slate-200 hover:bg-slate-100 dark:hover:bg-slate-800 cursor-pointer"
                      >
                        <Plus size={12} />
                        <span>Créer tag</span>
                      </button>
                    </div>
                  )}
                </div>
              </div>

              {/* Image de couverture */}
              <div className="rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-5 space-y-4 shadow-2xs">
                <h3 className="text-sm font-semibold text-slate-900 dark:text-white border-b border-slate-100 dark:border-slate-800 pb-2 flex items-center gap-2">
                  <ImageIcon size={15} className="text-indigo-600 dark:text-indigo-400" />
                  <span>Image de couverture (Thumbnail)</span>
                </h3>

                <FormField id="sheet-cover" label="URL de l image de couverture">
                  <input
                    id="sheet-cover"
                    type="text"
                    disabled={!canEdit}
                    value={coverImagePath}
                    onChange={(e) => setCoverImagePath(e.target.value)}
                    placeholder="https://... ou sélectionnez un média public ci-dessous"
                    className="w-full rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-950 px-3 py-2 text-xs text-slate-800 dark:text-slate-200 focus:outline-none"
                  />
                </FormField>

                {publicMedia.length > 0 && canEdit && (
                  <div>
                    <p className="text-2xs font-medium text-slate-500 mb-2">
                      Choisir depuis votre médiathèque publique :
                    </p>
                    <div className="flex gap-2 overflow-x-auto pb-1">
                      {publicMedia.slice(0, 8).map((asset) => (
                        <button
                          key={asset.id}
                          type="button"
                          onClick={() => setCoverImagePath(asset.url)}
                          className={cn(
                            "h-14 w-20 shrink-0 overflow-hidden rounded-lg border-2 transition-all cursor-pointer",
                            coverImagePath === asset.url
                              ? "border-indigo-600 ring-2 ring-indigo-600/20"
                              : "border-slate-200 dark:border-slate-800 opacity-80 hover:opacity-100"
                          )}
                          title={asset.original_filename}
                        >
                          {/* eslint-disable-next-line @next/next/no-img-element */}
                          <img src={asset.url} alt={asset.alt_text ?? ""} className="h-full w-full object-cover" />
                        </button>
                      ))}
                    </div>
                  </div>
                )}
              </div>

              {/* Permalien & SEO */}
              <div className="rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-5 space-y-4 shadow-2xs">
                <h3 className="text-sm font-semibold text-slate-900 dark:text-white border-b border-slate-100 dark:border-slate-800 pb-2">
                  Permalien & Métadonnées SEO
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
                    className="w-full font-mono rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-950 px-3 py-2 text-xs text-slate-800 dark:text-slate-200 focus:border-indigo-600 focus:outline-none disabled:bg-slate-50 shadow-2xs"
                  />
                </FormField>

                <FormField id="sheet-seo-title" label="Titre SEO (Meta Title - max 70 caractères)">
                  <input
                    id="sheet-seo-title"
                    maxLength={70}
                    disabled={!canEdit}
                    value={seoTitle}
                    onChange={(e) => setSeoTitle(e.target.value)}
                    placeholder={title || "Titre pour Google et OpenGraph"}
                    className="w-full rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-950 px-3 py-2 text-xs text-slate-800 dark:text-slate-200 focus:outline-none"
                  />
                </FormField>

                <FormField id="sheet-seo-desc" label="Description SEO (Meta Description - max 160 caractères)">
                  <textarea
                    id="sheet-seo-desc"
                    rows={2}
                    maxLength={160}
                    disabled={!canEdit}
                    value={seoDescription}
                    onChange={(e) => setSeoDescription(e.target.value)}
                    placeholder={excerpt || "Description affichée dans les résultats de recherche..."}
                    className="w-full rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-950 px-3 py-2 text-xs text-slate-800 dark:text-slate-200 focus:outline-none"
                  />
                </FormField>

                <p className="text-xs text-slate-500">
                  Adresse publique :{" "}
                  <code className="text-indigo-600 dark:text-indigo-400 bg-indigo-50 dark:bg-indigo-950/60 px-1.5 py-0.5 rounded">
                    {articlePublicUrl}
                  </code>
                </p>

                <div className="rounded-lg border border-slate-200 dark:border-slate-800 bg-slate-50/50 dark:bg-slate-950/50 p-4 font-sans">
                  <p className="text-xs text-slate-600 dark:text-slate-400 truncate">
                    {activeOrgSlug ?? "bindora"} › articles › {slug || "slug"}
                  </p>
                  <p className="text-base text-indigo-700 dark:text-indigo-400 hover:underline font-medium cursor-pointer truncate mt-0.5">
                    {seoTitle || title || "Titre de l article"}
                  </p>
                  <p className="text-xs text-slate-600 dark:text-slate-400 mt-1 line-clamp-2">
                    {seoDescription || excerpt || "Aucun résumé renseigné pour cet article."}
                  </p>
                </div>
              </div>
            </div>
          )}

          {/* Onglet 3 : Workflow & Historique */}
          {!isCreateMode && activeTab === "history" && (
            <div className="space-y-6">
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
          <div className="pt-2 border-t border-slate-200 dark:border-slate-800 flex flex-wrap items-center justify-between gap-2">
            <div className="flex items-center gap-2">
              {canDelete && (
                !confirmDelete ? (
                  <button
                    type="button"
                    onClick={() => setConfirmDelete(true)}
                    className="inline-flex items-center gap-1 rounded-lg px-2.5 py-1.5 text-xs font-medium text-rose-600 hover:bg-rose-50 dark:text-rose-400 dark:hover:bg-rose-950/40 transition-colors cursor-pointer"
                  >
                    <Trash2 size={13} />
                    <span>Supprimer</span>
                  </button>
                ) : (
                  <div className="flex items-center gap-2">
                    <button
                      type="button"
                      disabled={saving}
                      onClick={handleDeleteContent}
                      className="rounded-lg bg-rose-600 hover:bg-rose-700 text-white px-2.5 py-1 text-xs font-semibold cursor-pointer"
                    >
                      Confirmer la suppression
                    </button>
                    <button
                      type="button"
                      onClick={() => setConfirmDelete(false)}
                      className="text-xs text-slate-500 hover:text-slate-800 cursor-pointer"
                    >
                      Annuler
                    </button>
                  </div>
                )
              )}
              <span className="text-xs text-slate-500">
                {saving ? "Synchronisation..." : ""}
              </span>
            </div>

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
