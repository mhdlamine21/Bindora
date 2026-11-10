"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import Link from "next/link";
import {
  FileEdit,
  Eye,
  CheckCircle2,
  FileText,
  Upload,
  Users,
  ShieldCheck,
  ArrowRight,
  Send,
  Plus,
  ExternalLink,
} from "lucide-react";
import { contentsApi, getPublicSiteUrl, type Content, ApiError } from "@/lib/api-client";
import { MetricCard } from "@/components/ui/MetricCard";
import { StatusBadge } from "@/components/ui/StatusBadge";
import { Skeleton } from "@/components/ui/Skeleton";
import { EmptyState, ErrorState } from "@/components/ui/States";
import { Button } from "@/components/ui/Button";
import { useAuth } from "@/lib/auth-context";
import { useTheme } from "@/lib/theme-context";

interface Counts {
  draft: number;
  in_review: number;
  published: number;
  total: number;
}

type DashboardState =
  | { kind: "loading" }
  | { kind: "no-organization" }
  | { kind: "error" }
  | { kind: "ready"; counts: Counts; recentContents: Content[] };

export default function DashboardPage() {
  const router = useRouter();
  const { user } = useAuth();
  const { resolvedTheme } = useTheme();
  const [state, setState] = useState<DashboardState>({ kind: "loading" });
  const [quickTitle, setQuickTitle] = useState("");
  const [quickContent, setQuickContent] = useState("");
  const [isSubmittingQuickDraft, setIsSubmittingQuickDraft] = useState(false);
  const [quickDraftFeedback, setQuickDraftFeedback] = useState<string | null>(null);

  useEffect(() => {
    let cancelled = false;

    async function loadCounts() {
      try {
        const [draft, inReview, published, all] = await Promise.all([
          contentsApi.list({ status: "draft" }),
          contentsApi.list({ status: "in_review" }),
          contentsApi.list({ status: "published" }),
          contentsApi.list({}),
        ]);

        if (cancelled) return;

        setState({
          kind: "ready",
          counts: {
            draft: draft.meta.total,
            in_review: inReview.meta.total,
            published: published.meta.total,
            total: all.meta.total,
          },
          recentContents: all.data.slice(0, 5),
        });
      } catch (error) {
        if (cancelled) return;

        // Aucune organisation active : resolvetenant renvoie 404
        if (error instanceof ApiError && error.status === 404) {
          setState({ kind: "no-organization" });
          router.replace("/onboarding");
        } else {
          setState({ kind: "error" });
        }
      }
    }

    loadCounts();

    return () => {
      cancelled = true;
    };
  }, [router]);

  async function handleCreateQuickDraft(e: React.FormEvent) {
    e.preventDefault();
    if (!quickTitle.trim()) return;

    try {
      setIsSubmittingQuickDraft(true);
      const generatedSlug =
        quickTitle
          .toLowerCase()
          .normalize("NFD")
          .replace(/[\u0300-\u036f]/g, "")
          .replace(/[^a-z0-9]+/g, "-")
          .replace(/(^-|-$)+/g, "") +
        "-" +
        Date.now().toString().slice(-4);

      await contentsApi.create({
        title: quickTitle.trim(),
        slug: generatedSlug,
        type: "article",
        excerpt: quickContent.trim() || undefined,
        content: {
          type: "doc",
          content: [
            {
              type: "paragraph",
              content: [{ type: "text", text: quickContent.trim() || quickTitle.trim() }],
            },
          ],
        },
      });

      setQuickTitle("");
      setQuickContent("");
      setQuickDraftFeedback("Brouillon créé avec succès dans vos contenus !");

      // Rafraîchir les métriques
      const [draft, all] = await Promise.all([
        contentsApi.list({ status: "draft" }),
        contentsApi.list({}),
      ]);

      setState((prev) => {
        if (prev.kind !== "ready") return prev;
        return {
          ...prev,
          counts: {
            ...prev.counts,
            draft: draft.meta.total,
            total: all.meta.total,
          },
        };
      });

      setTimeout(() => setQuickDraftFeedback(null), 4000);
    } catch {
      setQuickDraftFeedback("Erreur lors de la création du brouillon.");
    } finally {
      setIsSubmittingQuickDraft(false);
    }
  }

  if (state.kind === "loading") {
    return (
      <div className="space-y-6">
        <Skeleton className="h-28 w-full rounded-2xl" />
        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
          <Skeleton className="h-32 rounded-xl" />
          <Skeleton className="h-32 rounded-xl" />
          <Skeleton className="h-32 rounded-xl" />
          <Skeleton className="h-32 rounded-xl" />
        </div>
        <div className="grid gap-6 lg:grid-cols-3">
          <Skeleton className="h-80 rounded-xl lg:col-span-2" />
          <Skeleton className="h-80 rounded-xl" />
        </div>
      </div>
    );
  }

  if (state.kind === "no-organization") {
    return (
      <EmptyState
        message="Vous n appartenez a aucune organisation pour le moment."
        action={
          <Button href="/onboarding" className="mt-2">
            Creer mon organisation
          </Button>
        }
      />
    );
  }

  if (state.kind === "error") {
    return <ErrorState message="Impossible de charger le tableau de bord. Reessayez dans un instant." />;
  }

  return (
    <div className="space-y-6">
      {/* 1. En-tête de page épuré et sobre style Shopify Polaris */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 border-b border-slate-200/80 dark:border-slate-800 pb-5">
        <div>
          <div className="flex items-center gap-2.5">
            <h1 className="text-2xl font-bold tracking-tight text-slate-900 dark:text-white">
              Tableau de bord
            </h1>
            <span className="inline-flex items-center gap-1.5 rounded-md bg-slate-100 dark:bg-slate-800 px-2 py-0.5 text-xs font-medium text-slate-600 dark:text-slate-300 border border-slate-200/60 dark:border-slate-700/60">
              <span className="h-1.5 w-1.5 rounded-full bg-emerald-500" />
              Espace actif
            </span>
          </div>
          <p className="mt-1 text-xs text-slate-500 dark:text-slate-400">
            Bienvenue {user?.name ? `${user.name}. ` : ""}Gestion éditoriale, validation de workflow et publication pour votre organisation.
          </p>
        </div>

        <div className="flex items-center gap-2.5">
          <Link
            href="/contents?action=new"
            className="inline-flex items-center gap-1.5 rounded-xl bg-slate-900 hover:bg-slate-800 text-white dark:bg-white dark:text-slate-900 dark:hover:bg-slate-100 px-3.5 py-2 text-xs font-semibold shadow-xs transition-colors"
          >
            <Plus size={14} />
            <span>Créer un contenu</span>
          </Link>
          <a
            href={getPublicSiteUrl(user?.active_organization?.slug, "", resolvedTheme)}
            target="_blank"
            rel="noreferrer"
            className="inline-flex items-center gap-1.5 rounded-xl border border-slate-200 bg-white hover:bg-slate-50 text-slate-700 dark:border-slate-800 dark:bg-slate-900 dark:text-slate-300 dark:hover:bg-slate-800 px-3 py-2 text-xs font-medium transition-colors"
          >
            <ExternalLink size={13} className="text-slate-400 dark:text-slate-500" />
            <span>Voir le portail</span>
          </a>
        </div>
      </div>

      {/* 2. Indicateurs clés d'exploitation */}
      <div className="grid gap-3.5 sm:grid-cols-2 lg:grid-cols-4">
        <MetricCard
          label="Brouillons en cours"
          value={state.counts.draft}
          href="/contents?status=draft"
          icon={FileEdit}
          badge="En rédaction"
        />
        <MetricCard
          label="En attente de relecture"
          value={state.counts.in_review}
          href="/contents?status=in_review"
          badge="À valider"
          icon={Eye}
        />
        <MetricCard
          label="Contenus publiés en ligne"
          value={state.counts.published}
          href="/contents?status=published"
          badge="En direct"
          icon={CheckCircle2}
        />
        <MetricCard
          label="Total des contenus"
          value={state.counts.total}
          href="/contents"
          icon={FileText}
        />
      </div>

      {/* 3. Zone principale : Contenus récents + Volet latéral d'actions */}
      <div className="grid gap-6 lg:grid-cols-3">
        {/* Colonne gauche (2/3) : Table des derniers articles et saisie rapide */}
        <div className="space-y-6 lg:col-span-2">
          {/* Tableau des articles récents */}
          <div className="rounded-xl border border-slate-200/80 bg-white shadow-2xs dark:border-slate-800 dark:bg-slate-900 overflow-hidden">
            <div className="flex items-center justify-between border-b border-slate-200/80 dark:border-slate-800 px-5 py-3.5">
              <div>
                <h2 className="text-sm font-semibold text-slate-900 dark:text-white">
                  Articles et contenus récents
                </h2>
                <p className="text-xs text-slate-500 dark:text-slate-400 mt-0.5">
                  Dernières modifications apportées par votre équipe éditoriale.
                </p>
              </div>
              <Link
                href="/contents"
                className="text-xs font-medium text-slate-600 hover:text-slate-900 dark:text-slate-400 dark:hover:text-white inline-flex items-center gap-1 transition-colors"
              >
                <span>Voir tout ({state.counts.total})</span>
                <ArrowRight size={13} />
              </Link>
            </div>

            {state.recentContents.length === 0 ? (
              <div className="p-8 text-center">
                <p className="text-xs text-slate-500 dark:text-slate-400">Aucun contenu créé pour le moment.</p>
                <Link
                  href="/contents?action=new"
                  className="mt-3 inline-flex items-center gap-1.5 rounded-lg bg-slate-900 hover:bg-slate-800 text-white dark:bg-white dark:text-slate-900 dark:hover:bg-slate-100 px-3 py-1.5 text-xs font-semibold shadow-2xs transition-colors"
                >
                  <Plus size={13} />
                  <span>Créer le premier article</span>
                </Link>
              </div>
            ) : (
              <div className="overflow-x-auto">
                <table className="w-full text-left text-xs">
                  <thead>
                    <tr className="border-b border-slate-100 dark:border-slate-800/80 bg-slate-50/60 dark:bg-slate-950/40 text-slate-500 dark:text-slate-400 font-medium">
                      <th className="px-5 py-3">Titre de l article</th>
                      <th className="px-5 py-3">Auteur</th>
                      <th className="px-5 py-3">Statut</th>
                      <th className="px-5 py-3">Dernière mise à jour</th>
                      <th className="px-5 py-3 text-right">Action</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-slate-100 dark:divide-slate-800/60">
                    {state.recentContents.map((content) => (
                      <tr key={content.id} className="hover:bg-slate-50/60 dark:hover:bg-slate-800/30 transition-colors">
                        <td className="px-5 py-3.5">
                          <Link href={`/contents?id=${content.id}`} className="font-semibold text-slate-900 dark:text-white hover:underline truncate block max-w-xs sm:max-w-sm">
                            {content.title}
                          </Link>
                          <span className="font-mono text-[10px] text-slate-400">/articles/{content.slug}</span>
                        </td>
                        <td className="px-5 py-3.5 text-slate-600 dark:text-slate-300 whitespace-nowrap">
                          {content.author?.name ?? "Éditeur"}
                        </td>
                        <td className="px-5 py-3.5 whitespace-nowrap">
                          <StatusBadge status={content.status} />
                        </td>
                        <td className="px-5 py-3.5 text-slate-500 whitespace-nowrap">
                          {content.updated_at ? new Date(content.updated_at).toLocaleDateString("fr-FR", { day: "numeric", month: "short", year: "numeric" }) : "-"}
                        </td>
                        <td className="px-5 py-3.5 text-right whitespace-nowrap">
                          <Link
                            href={`/contents?id=${content.id}`}
                            className="inline-flex items-center gap-1 rounded-md border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800 px-2.5 py-1 text-[11px] font-medium text-slate-700 dark:text-slate-200 hover:bg-slate-50 dark:hover:bg-slate-700 transition-colors"
                          >
                            <span>Ouvrir</span>
                          </Link>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            )}
          </div>

          {/* Brouillon express (style WordPress Quick Draft) */}
          <div className="rounded-xl border border-slate-200/80 bg-white p-5 shadow-2xs dark:border-slate-800 dark:bg-slate-900">
            <div className="flex items-center justify-between mb-2">
              <h3 className="text-xs font-semibold uppercase tracking-wider text-slate-700 dark:text-slate-300">
                Brouillon express
              </h3>
              <span className="text-[10px] text-slate-400 font-mono">Enregistrement instantané</span>
            </div>
            <p className="text-xs text-slate-500 dark:text-slate-400 mb-3">
              Capturez une idée d article. Elle apparaîtra immédiatement dans la colonne Brouillon.
            </p>

            <form onSubmit={handleCreateQuickDraft} className="space-y-3">
              <input
                type="text"
                placeholder="Titre de l article..."
                value={quickTitle}
                onChange={(e) => setQuickTitle(e.target.value)}
                className="w-full rounded-lg border border-slate-200 bg-slate-50/50 px-3 py-2 text-xs text-slate-900 placeholder-slate-400 focus:border-slate-400 focus:bg-white focus:outline-none dark:border-slate-800 dark:bg-slate-950 dark:text-slate-100 dark:placeholder-slate-500 dark:focus:border-slate-600 dark:focus:bg-slate-950"
                required
              />
              <textarea
                rows={2}
                placeholder="Notes ou amorce rapide..."
                value={quickContent}
                onChange={(e) => setQuickContent(e.target.value)}
                className="w-full rounded-lg border border-slate-200 bg-slate-50/50 px-3 py-2 text-xs text-slate-900 placeholder-slate-400 focus:border-slate-400 focus:bg-white focus:outline-none resize-none dark:border-slate-800 dark:bg-slate-950 dark:text-slate-100 dark:placeholder-slate-500 dark:focus:border-slate-600 dark:focus:bg-slate-950"
              />
              {quickDraftFeedback && (
                <p className="text-xs text-emerald-600 dark:text-emerald-400 font-medium">
                  {quickDraftFeedback}
                </p>
              )}
              <button
                type="submit"
                disabled={isSubmittingQuickDraft || !quickTitle.trim()}
                className="inline-flex items-center gap-1.5 rounded-lg bg-slate-900 hover:bg-slate-800 text-white dark:bg-white dark:text-slate-900 dark:hover:bg-slate-100 px-3.5 py-1.5 text-xs font-semibold shadow-2xs transition-colors disabled:opacity-50 cursor-pointer"
              >
                <Send size={12} />
                <span>{isSubmittingQuickDraft ? "Enregistrement..." : "Enregistrer"}</span>
              </button>
            </form>
          </div>
        </div>

        {/* Colonne droite (1/3) : Raccourcis opérationnels et état infrastructure */}
        <div className="space-y-6">
          <div className="rounded-xl border border-slate-200/80 bg-white p-4 shadow-2xs dark:border-slate-800 dark:bg-slate-900">
            <h3 className="text-xs font-semibold uppercase tracking-wider text-slate-500 dark:text-slate-400 mb-3 px-1">
              Actions rapides
            </h3>
            <div className="space-y-1">
              <Link
                href="/contents?action=new"
                className="flex items-center justify-between p-2 rounded-lg text-xs font-medium text-slate-700 dark:text-slate-200 hover:bg-slate-100 dark:hover:bg-slate-800 transition-colors"
              >
                <span className="flex items-center gap-2">
                  <FileText size={15} className="text-slate-400" />
                  Rédiger un article
                </span>
                <ArrowRight size={13} className="text-slate-400" />
              </Link>
              <Link
                href="/members"
                className="flex items-center justify-between p-2 rounded-lg text-xs font-medium text-slate-700 dark:text-slate-200 hover:bg-slate-100 dark:hover:bg-slate-800 transition-colors"
              >
                <span className="flex items-center gap-2">
                  <Users size={15} className="text-slate-400" />
                  Équipe et permissions
                </span>
                <ArrowRight size={13} className="text-slate-400" />
              </Link>
              <Link
                href="/media"
                className="flex items-center justify-between p-2 rounded-lg text-xs font-medium text-slate-700 dark:text-slate-200 hover:bg-slate-100 dark:hover:bg-slate-800 transition-colors"
              >
                <span className="flex items-center gap-2">
                  <Upload size={15} className="text-slate-400" />
                  Médiathèque S3
                </span>
                <ArrowRight size={13} className="text-slate-400" />
              </Link>
              <Link
                href="/privacy-center"
                className="flex items-center justify-between p-2 rounded-lg text-xs font-medium text-slate-700 dark:text-slate-200 hover:bg-slate-100 dark:hover:bg-slate-800 transition-colors"
              >
                <span className="flex items-center gap-2">
                  <ShieldCheck size={15} className="text-slate-400" />
                  Conformité RGPD
                </span>
                <ArrowRight size={13} className="text-slate-400" />
              </Link>
            </div>
          </div>

          <div className="rounded-xl border border-slate-200/80 bg-white p-4 shadow-2xs dark:border-slate-800 dark:bg-slate-900">
            <h3 className="text-xs font-semibold uppercase tracking-wider text-slate-500 dark:text-slate-400 mb-3 px-1">
              Infrastructure active
            </h3>
            <ul className="text-xs space-y-2 text-slate-600 dark:text-slate-300">
              <li className="flex items-center justify-between">
                <span className="text-slate-500">Organisation</span>
                <span className="font-medium text-slate-900 dark:text-white truncate max-w-44">
                  {user?.active_organization?.name ?? "Organisation active"}
                </span>
              </li>
              <li className="flex items-center justify-between">
                <span className="text-slate-500">Base de données</span>
                <span className="font-mono text-[11px] text-slate-700 dark:text-slate-200">MySQL 8 (isolée)</span>
              </li>
              <li className="flex items-center justify-between">
                <span className="text-slate-500">Stockage médias</span>
                <span className="font-mono text-[11px] text-slate-700 dark:text-slate-200">MinIO S3 actif</span>
              </li>
              <li className="flex items-center justify-between">
                <span className="text-slate-500">Authentification</span>
                <span className="font-mono text-[11px] text-slate-700 dark:text-slate-200">Sanctum SPA</span>
              </li>
            </ul>
          </div>
        </div>
      </div>
    </div>
  );
}
