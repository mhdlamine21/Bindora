import Link from "next/link";
import type { Metadata } from "next";
import { publicApi } from "@/lib/api-client";

export const metadata: Metadata = {
  title: "Actualites",
  description: "Les derniers contenus publies par cette organisation sur Bindora.",
};

export default async function HomePage() {
  const result = await publicApi.listContents();

  if (result === null || result.data.length === 0) {
    return (
      <main className="mx-auto max-w-3xl px-4 py-16 text-center">
        <h1 className="text-2xl font-semibold text-slate-900">Aucun contenu publie pour le moment</h1>
        <p className="mt-2 text-slate-600">Revenez bientot pour decouvrir les actualites.</p>
      </main>
    );
  }

  return (
    <main className="mx-auto max-w-3xl px-4 py-12">
      <h1 className="mb-8 text-2xl font-semibold text-slate-900">Actualites</h1>

      <ul className="space-y-6">
        {result.data.map((content) => (
          <li key={content.id} className="border-b border-slate-200 pb-6">
            <Link
              href={`/articles/${content.slug}`}
              className="text-lg font-medium text-indigo-800 hover:underline"
            >
              {content.title}
            </Link>
            {content.excerpt && <p className="mt-1 text-sm text-slate-600">{content.excerpt}</p>}
            {content.category && (
              <span className="mt-2 inline-block rounded-full bg-slate-100 px-2 py-0.5 text-xs text-slate-700">
                {content.category.name}
              </span>
            )}
          </li>
        ))}
      </ul>
    </main>
  );
}
