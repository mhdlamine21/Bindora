import type { Metadata } from "next";
import { SectionHeading } from "@/components/marketing/SectionHeading";
import { PricingCard } from "@/components/marketing/PricingCard";
import { PricingComparisonTable } from "@/components/marketing/PricingComparisonTable";
import { FAQAccordion } from "@/components/marketing/FAQAccordion";
import { pricingPlans } from "@/content/pricing";

export const metadata: Metadata = {
  title: "Tarifs",
  description: "Paliers de demonstration, facturation non encore implementee.",
};

export default function PricingPage() {
  return (
    <>
      <section className="mx-auto max-w-3xl px-4 py-16 text-center sm:px-6 sm:py-20">
        <SectionHeading
          eyebrow="Tarifs"
          title="Des paliers de demonstration, pas encore de facturation reelle"
          description="Cette page presente la structure tarifaire envisagee pour Bindora. Aucun paiement n est traite aujourd hui."
          align="center"
        />
      </section>

      <section className="mx-auto max-w-6xl px-4 pb-16 sm:px-6">
        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
          {pricingPlans.map((plan) => (
            <PricingCard key={plan.name} plan={plan} />
          ))}
        </div>
      </section>

      <section className="mx-auto max-w-6xl px-4 pb-20 sm:px-6">
        <h2 className="mb-6 text-xl font-medium text-ink">Comparaison detaillee</h2>
        <PricingComparisonTable />
      </section>

      <section className="mx-auto max-w-3xl px-4 pb-20 sm:px-6">
        <h2 className="mb-6 text-xl font-medium text-ink">Questions frequentes</h2>
        <FAQAccordion />
      </section>
    </>
  );
}
