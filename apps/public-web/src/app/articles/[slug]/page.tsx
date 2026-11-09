import Link from "next/link";
import { notFound } from "next/navigation";
import type { Metadata } from "next";
import { Clock, User } from "lucide-react";
import { publicApi } from "@/lib/api-client";
import { renderTiptapToSafeHtml } from "@/lib/render-content";

interface PageProps {
  params: Promise<{ slug: string }>;
  searchParams: Promise<{ org?: string }>;
}

export async function generateMetadata({ params, searchParams }: PageProps): Promise<Metadata> {
  const { slug } = await params;
  const { org } = await searchParams;
  const result = await publicApi.getContent(slug, org);

  if (result === null) {
    return { title: "Contenu introuvable" };
  }

  const { data } = result;

  return {
    title: data.seo_title ?? data.title,
    description: data.seo_description ?? data.excerpt ?? undefined,
    openGraph: {
      title: data.seo_title ?? data.title,
      description: data.seo_description ?? data.excerpt ?? undefined,
      type: "article",
      publishedTime: data.published_at,
      ...(data.cover_image_path ? { images: [data.cover_image_path] } : {}),
    },
    alternates: {
      canonical: `/articles/${data.slug}`,
    },
  };
}

export default async function ArticlePage({ params, searchParams }: PageProps) {
  const { slug } = await params;
  const { org } = await searchParams;
  const result = await publicApi.getContent(slug, org);

  // un contenu non publie ou inexistant renvoie 404, jamais de fuite
  // d information sur son existence ou son statut reel
  if (result === null) {
    notFound();
  }

  const { data } = result;
  const homeHref = org ? `/?org=${encodeURIComponent(org)}` : "/";

  const articleJsonLd = {
    "@context": "https://schema.org",
    "@type": "Article",
    headline: data.title,
    description: data.excerpt,
    datePublished: data.published_at,
    author: {
      "@type": data.author?.name ? "Person" : "Organization",
      name: data.author?.name ?? "Bindora CMS",
    },
  };

  return (
    <main className="mx-auto max-w-2xl px-4 py-12">
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(articleJsonLd) }}
      />
      {/* Fil d'Ariane (Breadcrumb) */}
      <nav aria-label="Fil d Ariane" className="mb-6 flex items-center gap-2 text-xs text-slate-500 dark:text-slate-400">
        <Link href={homeHref} className="hover:text-slate-900 dark:hover:text-white transition-colors">
          Accueil
        </Link>
        <span>/</span>
        <span className="text-slate-800 dark:text-slate-200 font-medium truncate max-w-xs">{data.title}</span>
      </nav>

      <article>
        <h1 className="text-3xl font-semibold text-slate-900 dark:text-white">{data.title}</h1>

        <div className="mt-3 flex flex-wrap items-center gap-3 text-sm text-slate-500 dark:text-slate-400">
          {data.published_at && (
            <time dateTime={data.published_at}>
              {new Date(data.published_at).toLocaleDateString("fr-FR", {
                day: "numeric",
                month: "long",
                year: "numeric",
              })}
            </time>
          )}
          {data.author?.name && (
            <span className="inline-flex items-center gap-1 text-xs">
              <User size={13} />
              <span>{data.author.name}</span>
            </span>
          )}
          {data.reading_time && (
            <span className="inline-flex items-center gap-1 text-xs">
              <Clock size={13} />
              <span>{data.reading_time} min de lecture</span>
            </span>
          )}
          {data.category && (
            <Link
              href={`${homeHref}${homeHref.includes("?") ? "&" : "?"}category=${encodeURIComponent(data.category.slug)}`}
              className="rounded-md bg-slate-100 dark:bg-slate-800 px-2 py-0.5 text-xs text-slate-700 dark:text-slate-300 hover:bg-slate-200"
            >
              {data.category.name}
            </Link>
          )}
        </div>

        {data.cover_image_path && (
          <div className="mt-6 overflow-hidden rounded-2xl border border-slate-200 dark:border-slate-800">
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img
              src={data.cover_image_path}
              alt={data.title}
              className="max-h-96 w-full object-cover"
            />
          </div>
        )}

        {data.excerpt && <p className="mt-6 text-lg text-slate-700 dark:text-slate-300 leading-relaxed">{data.excerpt}</p>}

        {/* contenu principal, converti depuis le json tiptap et sanitize
            avant rendu, voir src/lib/render-content.ts */}
        <div
          className="prose prose-slate dark:prose-invert mt-6 max-w-none"
          dangerouslySetInnerHTML={{ __html: renderTiptapToSafeHtml(data.content) }}
        />

        {data.tags.length > 0 && (
          <div className="mt-8 flex flex-wrap gap-2">
            {data.tags.map((tag) => (
              <Link
                key={tag.id}
                href={`${homeHref}${homeHref.includes("?") ? "&" : "?"}tag=${encodeURIComponent(tag.slug)}`}
                className="rounded-full bg-slate-100 dark:bg-slate-800 border border-slate-200/60 dark:border-slate-700/60 px-3 py-1 text-xs text-slate-700 dark:text-slate-300 font-medium hover:border-indigo-400"
              >
                #{tag.name}
              </Link>
            ))}
          </div>
        )}
      </article>
    </main>
  );
}
