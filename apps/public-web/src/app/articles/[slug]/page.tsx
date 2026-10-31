import Link from "next/link";
import { notFound } from "next/navigation";
import type { Metadata } from "next";
import { publicApi } from "@/lib/api-client";
import { renderTiptapToSafeHtml } from "@/lib/render-content";

interface PageProps {
  params: Promise<{ slug: string }>;
}

export async function generateMetadata({ params }: PageProps): Promise<Metadata> {
  const { slug } = await params;
  const result = await publicApi.getContent(slug);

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
    },
    alternates: {
      canonical: `/articles/${data.slug}`,
    },
  };
}

export default async function ArticlePage({ params }: PageProps) {
  const { slug } = await params;
  const result = await publicApi.getContent(slug);

  // un contenu non publie ou inexistant renvoie 404, jamais de fuite
  // d information sur son existence ou son statut reel
  if (result === null) {
    notFound();
  }

  const { data } = result;

  const articleJsonLd = {
    "@context": "https://schema.org",
    "@type": "Article",
    headline: data.title,
    description: data.excerpt,
    datePublished: data.published_at,
    author: {
      "@type": "Organization",
      name: "Bindora CMS",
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
        <Link href="/" className="hover:text-slate-900 dark:hover:text-white transition-colors">
          Accueil
        </Link>
        <span>/</span>
        <span className="text-slate-800 dark:text-slate-200 font-medium truncate max-w-xs">{data.title}</span>
      </nav>

      <article>
        <h1 className="text-3xl font-semibold text-slate-900 dark:text-white">{data.title}</h1>

        <div className="mt-2 flex items-center gap-3 text-sm text-slate-500 dark:text-slate-400">
          <time dateTime={data.published_at}>
            {new Date(data.published_at).toLocaleDateString("fr-FR", {
              day: "numeric",
              month: "long",
              year: "numeric",
            })}
          </time>
          {data.category && <span className="rounded-md bg-slate-100 dark:bg-slate-800 px-2 py-0.5 text-xs text-slate-700 dark:text-slate-300">{data.category.name}</span>}
        </div>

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
              <span
                key={tag.id}
                className="rounded-full bg-slate-100 dark:bg-slate-800 border border-slate-200/60 dark:border-slate-700/60 px-3 py-1 text-xs text-slate-700 dark:text-slate-300 font-medium"
              >
                #{tag.name}
              </span>
            ))}
          </div>
        )}
      </article>
    </main>
  );
}
