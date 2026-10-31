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
  UserPlus,
  ShieldCheck,
  Sparkles,
  ArrowRight,
  Send,
  Plus,
} from "lucide-react";
import { contentsApi, ApiError } from "@/lib/api-client";
import { MetricCard } from "@/components/ui/MetricCard";
import { Skeleton } from "@/components/ui/Skeleton";
import { EmptyState, ErrorState } from "@/components/ui/States";
import { Button } from "@/components/ui/Button";
import { useAuth } from "@/lib/auth-context";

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
  | { kind: "ready"; counts: Counts };

export default function DashboardPage() {
  const router = useRouter();
  const { user } = useAuth();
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
    <div className="space-y-8">
      {/* 1. Bannière d'accueil style Shopify / WordPress */}
      <div className="relative overflow-hidden rounded-2xl border border-indigo-100 bg-linear-to-r from-indigo-900 via-indigo-950 to-slate-950 p-6 text-white shadow-md dark:border-slate-800">
        <div className="relative z-10 flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
          <div>
            <div className="inline-flex items-center gap-1.5 rounded-full bg-indigo-500/20 px-3 py-1 text-xs font-semibold text-indigo-300 backdrop-blur-xs">
              <Sparkles size={13} className="text-amber-400" />
              <span>Studio Éditorial Bindora</span>
            </div>
            <h1 className="mt-2 text-2xl font-bold tracking-tight text-white sm:text-3xl">
              Bonjour, {user?.name ?? "Éditeur"} 👋
            </h1>
            <p className="mt-1 text-xs text-indigo-200/80 max-w-xl">
              Votre espace de collaboration multi-tenant. Rédigez, soumettez pour relecture et publiez vos articles et pages en toute confiance.
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-2.5">
            <Link
              href="/contents?action=new"
              className="inline-flex items-center gap-2 rounded-xl bg-indigo-500 px-4 py-2.5 text-xs font-semibold text-white shadow-sm hover:bg-indigo-400 active:scale-[0.98] transition-all"
            >
              <Plus size={15} />
              <span>Créer un contenu</span>
            </Link>
            <Link
              href="/contents"
              className="inline-flex items-center gap-2 rounded-xl bg-white px-4 py-2.5 text-xs font-semibold text-slate-900 shadow-sm hover:bg-slate-100 transition-colors"
            >
              <FileText size={15} className="text-indigo-600" />
              <span>Gérer les contenus</span>
            </Link>
            <a
              href="http://localhost:3001"
              target="_blank"
              rel="noreferrer"
              className="inline-flex items-center gap-2 rounded-xl border border-indigo-400/30 bg-indigo-900/40 px-4 py-2.5 text-xs font-semibold text-indigo-100 hover:bg-indigo-800/40 transition-colors"
            >
              <span>Portail public</span>
              <ArrowRight size={14} />
            </a>
          </div>
        </div>
      </div>

      {/* 2. Métriques clés (Cards avec hover moderne et support sombre/clair) */}
      <div>
        <div className="flex items-center justify-between mb-4">
          <h2 className="text-sm font-bold uppercase tracking-wider text-slate-500 dark:text-slate-400">
            Aperçu de la publication
          </h2>
          <span className="text-xs text-slate-400 dark:text-slate-500">
            Total : {state.counts.total} contenus
          </span>
        </div>

        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
          <MetricCard
            label="Brouillons en cours"
            value={state.counts.draft}
            href="/contents?status=draft"
            icon={FileEdit}
            badge="En création"
            accentColor="indigo"
          />
          <MetricCard
            label="En attente de relecture"
            value={state.counts.in_review}
            href="/contents?status=in_review"
            badge="À valider"
            icon={Eye}
            accentColor="amber"
          />
          <MetricCard
            label="Contenus publiés"
            value={state.counts.published}
            href="/contents?status=published"
            badge="En ligne"
            icon={CheckCircle2}
            accentColor="emerald"
          />
          <MetricCard
            label="Total des contenus créés"
            value={state.counts.total}
            href="/contents"
            badge="Multi-tenant"
            icon={FileText}
            accentColor="sky"
          />
        </div>
      </div>

      {/* 3. Zone à 2 colonnes : Workflow & Brouillon rapide (WordPress style) */}
      <div className="grid gap-6 lg:grid-cols-3">
        {/* Colonne gauche : Pipeline de validation éditoriale */}
        <div className="space-y-6 lg:col-span-2">
          {/* Cycle éditorial interactif */}
          <div className="rounded-2xl border border-slate-200/80 bg-white p-6 shadow-xs dark:border-slate-800 dark:bg-slate-900">
            <h3 className="text-base font-bold text-slate-900 dark:text-white">
              Workflow éditorial à 7 états
            </h3>
            <p className="mt-1 text-xs text-slate-500 dark:text-slate-400">
              Chaque contenu suit une gouvernance rigoureuse assurant la conformité et la relecture obligatoire avant mise en ligne.
            </p>

            <div className="mt-6 grid grid-cols-2 sm:grid-cols-4 gap-3">
              <div className="rounded-xl border border-slate-200 bg-slate-50/70 p-3.5 dark:border-slate-800 dark:bg-slate-950/60">
                <span className="text-[10px] font-bold uppercase tracking-wider text-slate-500">Étape 1</span>
                <p className="font-semibold text-slate-900 dark:text-white text-xs mt-1">Brouillon</p>
                <p className="text-[11px] text-slate-500 mt-0.5">Rédaction par l auteur</p>
              </div>

              <div className="rounded-xl border border-amber-200 bg-amber-50/40 p-3.5 dark:border-amber-900/30 dark:bg-amber-950/20">
                <span className="text-[10px] font-bold uppercase tracking-wider text-amber-600 dark:text-amber-400">Étape 2</span>
                <p className="font-semibold text-amber-900 dark:text-amber-300 text-xs mt-1">Relecture</p>
                <p className="text-[11px] text-amber-700/80 dark:text-amber-400/70 mt-0.5">Validation par le reviewer</p>
              </div>

              <div className="rounded-xl border border-blue-200 bg-blue-50/40 p-3.5 dark:border-blue-900/30 dark:bg-blue-950/20">
                <span className="text-[10px] font-bold uppercase tracking-wider text-blue-600 dark:text-blue-400">Étape 3</span>
                <p className="font-semibold text-blue-900 dark:text-blue-300 text-xs mt-1">Approbation</p>
                <p className="text-[11px] text-blue-700/80 dark:text-blue-400/70 mt-0.5">Prêt pour programmation</p>
              </div>

              <div className="rounded-xl border border-emerald-200 bg-emerald-50/40 p-3.5 dark:border-emerald-900/30 dark:bg-emerald-950/20">
                <span className="text-[10px] font-bold uppercase tracking-wider text-emerald-600 dark:text-emerald-400">Étape 4</span>
                <p className="font-semibold text-emerald-900 dark:text-emerald-300 text-xs mt-1">Publication</p>
                <p className="text-[11px] text-emerald-700/80 dark:text-emerald-400/70 mt-0.5">En ligne sur le sous-domaine</p>
              </div>
            </div>

            {/* Raccourcis d actions rapides */}
            <div className="mt-6 pt-5 border-t border-slate-100 dark:border-slate-800 flex flex-wrap gap-3">
              <Link
                href="/contents"
                className="inline-flex items-center gap-2 rounded-lg border border-slate-200 bg-white px-3 py-2 text-xs font-semibold text-slate-700 hover:bg-slate-50 hover:text-slate-900 transition-colors dark:border-slate-800 dark:bg-slate-950 dark:text-slate-300 dark:hover:bg-slate-800 dark:hover:text-white"
              >
                <FileEdit size={14} className="text-indigo-600 dark:text-indigo-400" />
                <span>Voir le Kanban éditorial</span>
              </Link>
              <Link
                href="/media"
                className="inline-flex items-center gap-2 rounded-lg border border-slate-200 bg-white px-3 py-2 text-xs font-semibold text-slate-700 hover:bg-slate-50 hover:text-slate-900 transition-colors dark:border-slate-800 dark:bg-slate-950 dark:text-slate-300 dark:hover:bg-slate-800 dark:hover:text-white"
              >
                <Upload size={14} className="text-indigo-600 dark:text-indigo-400" />
                <span>Uploader des médias S3</span>
              </Link>
              <Link
                href="/members"
                className="inline-flex items-center gap-2 rounded-lg border border-slate-200 bg-white px-3 py-2 text-xs font-semibold text-slate-700 hover:bg-slate-50 hover:text-slate-900 transition-colors dark:border-slate-800 dark:bg-slate-950 dark:text-slate-300 dark:hover:bg-slate-800 dark:hover:text-white"
              >
                <UserPlus size={14} className="text-indigo-600 dark:text-indigo-400" />
                <span>Inviter un collaborateur</span>
              </Link>
            </div>
          </div>
        </div>

        {/* Colonne droite : Brouillon Rapide inspiré de WordPress */}
        <div className="space-y-6">
          <div className="rounded-2xl border border-slate-200/80 bg-white p-5 shadow-xs dark:border-slate-800 dark:bg-slate-900">
            <div className="flex items-center justify-between mb-3">
              <div className="flex items-center gap-2">
                <FileEdit size={16} className="text-indigo-600 dark:text-indigo-400" />
                <h3 className="text-sm font-bold text-slate-900 dark:text-white">
                  Brouillon rapide
                </h3>
              </div>
              <span className="text-[10px] text-slate-400 font-mono">WordPress style</span>
            </div>
            <p className="text-xs text-slate-500 dark:text-slate-400 mb-4">
              Une idée d article en tête ? Enregistrez-la immédiatement en brouillon.
            </p>

            <form onSubmit={handleCreateQuickDraft} className="space-y-3">
              <div>
                <input
                  type="text"
                  placeholder="Titre de votre contenu..."
                  value={quickTitle}
                  onChange={(e) => setQuickTitle(e.target.value)}
                  className="w-full rounded-lg border border-slate-200 bg-slate-50/60 px-3 py-2 text-xs text-slate-900 placeholder-slate-400 focus:border-indigo-500 focus:bg-white focus:outline-none dark:border-slate-800 dark:bg-slate-950 dark:text-slate-100 dark:placeholder-slate-500"
                  required
                />
              </div>

              <div>
                <textarea
                  rows={3}
                  placeholder="Notes, amorce, idées à développer..."
                  value={quickContent}
                  onChange={(e) => setQuickContent(e.target.value)}
                  className="w-full rounded-lg border border-slate-200 bg-slate-50/60 px-3 py-2 text-xs text-slate-900 placeholder-slate-400 focus:border-indigo-500 focus:bg-white focus:outline-none resize-none dark:border-slate-800 dark:bg-slate-950 dark:text-slate-100 dark:placeholder-slate-500"
                />
              </div>

              {quickDraftFeedback && (
                <p className="text-xs text-emerald-600 dark:text-emerald-400 font-medium">
                  {quickDraftFeedback}
                </p>
              )}

              <button
                type="submit"
                disabled={isSubmittingQuickDraft || !quickTitle.trim()}
                className="w-full inline-flex items-center justify-center gap-2 rounded-lg bg-indigo-600 px-3 py-2 text-xs font-semibold text-white shadow-xs hover:bg-indigo-700 disabled:opacity-50 transition-colors cursor-pointer dark:bg-indigo-500 dark:hover:bg-indigo-600"
              >
                <Send size={13} />
                <span>{isSubmittingQuickDraft ? "Enregistrement..." : "Enregistrer le brouillon"}</span>
              </button>
            </form>
          </div>

          {/* Badge de sécurité & gouvernance */}
          <div className="rounded-2xl border border-slate-200/80 bg-white p-5 shadow-xs dark:border-slate-800 dark:bg-slate-900">
            <div className="flex items-center gap-2 mb-2">
              <ShieldCheck size={18} className="text-emerald-600 dark:text-emerald-400" />
              <h3 className="text-xs font-bold uppercase tracking-wider text-slate-900 dark:text-white">
                Gouvernance Active
              </h3>
            </div>
            <ul className="text-xs space-y-1.5 text-slate-600 dark:text-slate-300">
              <li className="flex items-center gap-2">
                <span className="h-1.5 w-1.5 rounded-full bg-emerald-500 shrink-0" />
                <span>Isolation stricte par base de données</span>
              </li>
              <li className="flex items-center gap-2">
                <span className="h-1.5 w-1.5 rounded-full bg-emerald-500 shrink-0" />
                <span>Cookies HTTP-only sécurisés (Sanctum)</span>
              </li>
              <li className="flex items-center gap-2">
                <span className="h-1.5 w-1.5 rounded-full bg-emerald-500 shrink-0" />
                <span>Stockage S3 / MinIO avec URL signées</span>
              </li>
            </ul>
          </div>
        </div>
      </div>
    </div>
  );
}
