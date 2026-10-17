import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { Check } from "lucide-react";
import { SectionHeading } from "@/components/marketing/SectionHeading";
import { ProductMockup } from "@/components/product/ProductMockup";
import { CTASection } from "@/components/marketing/CTASection";
import { solutions } from "@/content/solutions";

interface PageProps {
  params: Promise<{ segment: string }>;
}

export const dynamicParams = false;

export function generateStaticParams() {
  return solutions.map((solution) => ({ segment: solution.slug }));
}

export async function generateMetadata({ params }: PageProps): Promise<Metadata> {
  const { segment } = await params;
  const solution = solutions.find((item) => item.slug === segment);

  return { title: solution?.name ?? "Solution introuvable" };
}

export default async function SolutionPage({ params }: PageProps) {
  const { segment } = await params;
  const solution = solutions.find((item) => item.slug === segment);

  if (!solution) {
    notFound();
  }

  return (
    <>
      <section className="mx-auto max-w-3xl px-4 py-16 sm:px-6 sm:py-20">
        <SectionHeading
          eyebrow="Solution"
          title={solution.name}
          description={solution.tagline}
        />
        <p className="mt-4 text-sm leading-relaxed text-text-muted">{solution.description}</p>
      </section>

      <section className="mx-auto grid max-w-6xl gap-10 px-4 pb-20 sm:px-6 lg:grid-cols-2 lg:items-center">
        <ul className="space-y-3">
          {solution.needs.map((need) => (
            <li key={need} className="flex items-start gap-2 text-sm text-text-slate">
              <Check size={16} className="mt-0.5 shrink-0 text-published" aria-hidden="true" />
              {need}
            </li>
          ))}
        </ul>

        <div className="flex justify-center">
          <ProductMockup
            title={solution.scenario.split(" :")[0]}
            status="published"
            organization={solution.name}
            reviewComment={solution.scenario}
          />
        </div>
      </section>

      <section className="mx-auto max-w-6xl px-4 pb-20 sm:px-6">
        <CTASection
          title="Voyez comment cela s appliquerait a votre organisation."
          description="Explorez une organisation de demonstration adaptee a votre secteur."
          primaryLabel="Explorer la demo"
          primaryHref="/contact"
        />
      </section>
    </>
  );
}
