import type { Metadata } from "next";
import Link from "next/link";
import { ArrowRight } from "lucide-react";
import { SectionHeading } from "@/components/marketing/SectionHeading";
import { solutions } from "@/content/solutions";

export const metadata: Metadata = {
  title: "Solutions",
  description: "Bindora pour les ecoles, ONG, medias locaux, PME et institutions.",
};

export default function SolutionsPage() {
  return (
    <section className="mx-auto max-w-6xl px-4 py-16 sm:px-6 sm:py-20">
      <SectionHeading
        eyebrow="Solutions"
        title="Chaque organisation a ses propres contraintes editoriales"
        description="Bindora s adapte a la realite de votre equipe, pas l inverse."
      />

      <div className="mt-10 grid gap-4 sm:grid-cols-2">
        {solutions.map((solution) => (
          <Link
            key={solution.slug}
            href={`/solutions/${solution.slug}`}
            className="group flex flex-col rounded-lg border border-border bg-white p-6 transition-colors hover:border-indigo"
          >
            <h2 className="text-base font-medium text-ink">{solution.name}</h2>
            <p className="mt-2 text-sm text-text-muted">{solution.tagline}</p>
            <span className="mt-4 flex items-center gap-1.5 text-sm font-medium text-indigo">
              En savoir plus
              <ArrowRight size={15} className="transition-transform group-hover:translate-x-0.5" aria-hidden="true" />
            </span>
          </Link>
        ))}
      </div>
    </section>
  );
}
