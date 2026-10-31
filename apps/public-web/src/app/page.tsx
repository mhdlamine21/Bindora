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
      <main className="mx-auto max-w-3xl px-4 py-20 text-center">
        <div className="mx-auto max-w-md rounded-2xl border border-slate-200 dark:border-slate-800 bg-white/60 dark:bg-slate-900/60 p-8 shadow-xs">
          <h1 className="text-xl font-semibold text-slate-900 dark:text-white">Aucun contenu publié pour le moment</h1>
          <p className="mt-2 text-sm text-slate-600 dark:text-slate-400">Revenez bientôt pour découvrir les actualités.</p>
        </div>
      </main>
    );
  }

  return (
    <main className="mx-auto max-w-3xl px-4 py-12">
      <h1 className="mb-8 text-2xl font-bold tracking-tight text-slate-900 dark:text-white">Actualités</h1>

      <ul className="space-y-6">
        {result.data.map((content) => (
          <li key={content.id} className="border-b border-slate-200 dark:border-slate-800 pb-6 transition-all">
            <Link
              href={`/articles/${content.slug}`}
              className="text-lg font-semibold text-indigo-700 dark:text-indigo-400 hover:text-indigo-600 dark:hover:text-indigo-300 hover:underline"
            >
              {content.title}
            </Link>
            {content.excerpt && <p className="mt-1.5 text-sm text-slate-600 dark:text-slate-300 leading-relaxed">{content.excerpt}</p>}
            {content.category && (
              <span className="mt-2.5 inline-block rounded-full bg-slate-100 dark:bg-slate-800 px-2.5 py-0.5 text-xs font-medium text-slate-700 dark:text-slate-300 border border-slate-200/60 dark:border-slate-700/60">
                {content.category.name}
              </span>
            )}
          </li>
        ))}
      </ul>
    </main>
  );
}
