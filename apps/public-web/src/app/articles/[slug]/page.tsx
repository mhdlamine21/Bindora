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

  return (
    <main className="mx-auto max-w-2xl px-4 py-12">
      <article>
        <h1 className="text-3xl font-semibold text-slate-900">{data.title}</h1>

        <div className="mt-2 flex items-center gap-3 text-sm text-slate-500">
          <time dateTime={data.published_at}>
            {new Date(data.published_at).toLocaleDateString("fr-FR", {
              day: "numeric",
              month: "long",
              year: "numeric",
            })}
          </time>
          {data.category && <span>{data.category.name}</span>}
        </div>

        {data.excerpt && <p className="mt-6 text-lg text-slate-700">{data.excerpt}</p>}

        {/* contenu principal, converti depuis le json tiptap et sanitize
            avant rendu, voir src/lib/render-content.ts */}
        <div
          className="prose prose-slate mt-6 max-w-none"
          dangerouslySetInnerHTML={{ __html: renderTiptapToSafeHtml(data.content) }}
        />

        {data.tags.length > 0 && (
          <div className="mt-8 flex flex-wrap gap-2">
            {data.tags.map((tag) => (
              <span
                key={tag.id}
                className="rounded-full bg-slate-100 px-3 py-1 text-xs text-slate-700"
              >
                {tag.name}
              </span>
            ))}
          </div>
        )}
      </article>
    </main>
  );
}
