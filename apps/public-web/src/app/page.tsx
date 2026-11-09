import Link from "next/link";
import type { Metadata } from "next";
import { Clock, User, Search } from "lucide-react";
import { publicApi } from "@/lib/api-client";

export const metadata: Metadata = {
  title: "Actualites",
  description: "Les derniers contenus publies par cette organisation sur Bindora.",
};

interface HomePageProps {
  searchParams: Promise<{
    category?: string;
    tag?: string;
    search?: string;
    org?: string;
  }>;
}

export default async function HomePage({ searchParams }: HomePageProps) {
  const params = await searchParams;
  const org = params.org;

  const [result, categoriesRes, tagsRes] = await Promise.all([
    publicApi.listContents({
      category: params.category,
      tag: params.tag,
      search: params.search,
      org,
    }),
    publicApi.listCategories(org),
    publicApi.listTags(org),
  ]);

  const categories = categoriesRes?.data ?? [];
  const tags = tagsRes?.data ?? [];
  const hasActiveFilters = Boolean(params.category || params.tag || params.search);

  function buildHref(path: string, extra?: Record<string, string | undefined>) {
    const query = new URLSearchParams();
    if (org) query.set("org", org);
    if (extra) {
      for (const [k, v] of Object.entries(extra)) {
        if (v) query.set(k, v);
      }
    }
    const qs = query.toString();
    return `${path}${qs ? `?${qs}` : ""}`;
  }

  if ((result === null || result.data.length === 0) && !hasActiveFilters) {
    return (
      <main className="mx-auto max-w-3xl px-4 py-20 text-center">
        <div className="mx-auto max-w-md rounded-2xl border border-slate-200 dark:border-slate-800 bg-white/60 dark:bg-slate-900/60 p-8 shadow-xs">
          <h1 className="text-xl font-semibold text-slate-900 dark:text-white">Aucun contenu publié pour le moment</h1>
          <p className="mt-2 text-sm text-slate-600 dark:text-slate-400">Revenez bientôt pour découvrir les actualités.</p>
        </div>
      </main>
    );
  }

  const contents = result?.data ?? [];

  return (
    <main className="mx-auto max-w-3xl px-4 py-12">
      <div className="mb-8 flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
        <h1 className="text-2xl font-bold tracking-tight text-slate-900 dark:text-white">Actualités</h1>

        <form action="/" method="GET" className="relative w-full sm:w-64">
          {org && <input type="hidden" name="org" value={org} />}
          {params.category && <input type="hidden" name="category" value={params.category} />}
          <Search size={14} className="pointer-events-none absolute left-3 top-1/2 -translate-y-1/2 text-slate-400" />
          <input
            type="search"
            name="search"
            defaultValue={params.search ?? ""}
            placeholder="Rechercher un article..."
            aria-label="Rechercher un article"
            className="w-full rounded-lg border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 pl-8 pr-3 py-1.5 text-xs text-slate-900 dark:text-slate-100 placeholder-slate-400 focus:border-indigo-600 focus:outline-none"
          />
        </form>
      </div>

      {/* Filtres par catégories et tags */}
      {(categories.length > 0 || tags.length > 0 || hasActiveFilters) && (
        <div className="mb-8 flex flex-wrap items-center gap-2">
          <Link
            href={buildHref("/")}
            className={`rounded-full px-3 py-1 text-xs font-medium transition-colors ${
              !params.category && !params.tag
                ? "bg-indigo-600 text-white"
                : "bg-slate-100 dark:bg-slate-800 text-slate-600 dark:text-slate-300 hover:bg-slate-200"
            }`}
          >
            Tous
          </Link>
          {categories.map((cat) => (
            <Link
              key={cat.id}
              href={buildHref("/", { category: cat.slug })}
              className={`rounded-full px-3 py-1 text-xs font-medium transition-colors ${
                params.category === cat.slug
                  ? "bg-indigo-600 text-white"
                  : "bg-slate-100 dark:bg-slate-800 text-slate-600 dark:text-slate-300 hover:bg-slate-200"
              }`}
            >
              {cat.name}
            </Link>
          ))}
          {tags.map((t) => (
            <Link
              key={t.id}
              href={buildHref("/", { tag: t.slug })}
              className={`rounded-full px-2.5 py-1 text-xs font-medium border transition-colors ${
                params.tag === t.slug
                  ? "border-indigo-600 bg-indigo-50 text-indigo-700 dark:bg-indigo-950 dark:text-indigo-300"
                  : "border-slate-200 dark:border-slate-800 text-slate-500 dark:text-slate-400 hover:border-slate-400"
              }`}
            >
              #{t.name}
            </Link>
          ))}
        </div>
      )}

      {contents.length === 0 ? (
        <div className="rounded-xl border border-slate-200 dark:border-slate-800 bg-white/60 dark:bg-slate-900/60 p-8 text-center">
          <p className="text-sm font-medium text-slate-700 dark:text-slate-300">
            Aucun article ne correspond à votre filtre.
          </p>
          <Link href={buildHref("/")} className="mt-2 inline-block text-xs font-semibold text-indigo-600 hover:underline">
            Réinitialiser les filtres
          </Link>
        </div>
      ) : (
        <ul className="space-y-6">
          {contents.map((content) => (
            <li key={content.id} className="border-b border-slate-200 dark:border-slate-800 pb-6 transition-all">
              {content.cover_image_path && (
                <Link href={buildHref(`/articles/${content.slug}`)} className="mb-3 block overflow-hidden rounded-xl border border-slate-200 dark:border-slate-800">
                  {/* eslint-disable-next-line @next/next/no-img-element */}
                  <img
                    src={content.cover_image_path}
                    alt={content.title}
                    className="h-48 w-full object-cover transition-transform hover:scale-[1.01]"
                  />
                </Link>
              )}

              <Link
                href={buildHref(`/articles/${content.slug}`)}
                className="text-lg font-semibold text-indigo-700 dark:text-indigo-400 hover:text-indigo-600 dark:hover:text-indigo-300 hover:underline"
              >
                {content.title}
              </Link>

              <div className="mt-1.5 flex flex-wrap items-center gap-3 text-xs text-slate-500 dark:text-slate-400">
                {content.published_at && (
                  <time dateTime={content.published_at}>
                    {new Date(content.published_at).toLocaleDateString("fr-FR", {
                      day: "numeric",
                      month: "short",
                      year: "numeric",
                    })}
                  </time>
                )}
                {content.author?.name && (
                  <span className="inline-flex items-center gap-1">
                    <User size={12} />
                    <span>{content.author.name}</span>
                  </span>
                )}
                {content.reading_time && (
                  <span className="inline-flex items-center gap-1">
                    <Clock size={12} />
                    <span>{content.reading_time} min de lecture</span>
                  </span>
                )}
              </div>

              {content.excerpt && (
                <p className="mt-2 text-sm text-slate-600 dark:text-slate-300 leading-relaxed">
                  {content.excerpt}
                </p>
              )}

              <div className="mt-3 flex flex-wrap items-center gap-2">
                {content.category && (
                  <Link
                    href={buildHref("/", { category: content.category.slug })}
                    className="inline-block rounded-full bg-slate-100 dark:bg-slate-800 px-2.5 py-0.5 text-xs font-medium text-slate-700 dark:text-slate-300 border border-slate-200/60 dark:border-slate-700/60 hover:border-indigo-400"
                  >
                    {content.category.name}
                  </Link>
                )}
                {content.tags?.map((tag) => (
                  <Link
                    key={tag.id}
                    href={buildHref("/", { tag: tag.slug })}
                    className="text-xs text-slate-500 dark:text-slate-400 hover:text-indigo-600"
                  >
                    #{tag.name}
                  </Link>
                ))}
              </div>
            </li>
          ))}
        </ul>
      )}
    </main>
  );
}
