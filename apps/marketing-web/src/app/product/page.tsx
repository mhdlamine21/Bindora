import type { Metadata } from "next";
import { SectionHeading } from "@/components/marketing/SectionHeading";
import { FeatureNarrative } from "@/components/marketing/FeatureNarrative";
import { ProductMockup } from "@/components/product/ProductMockup";
import { CTASection } from "@/components/marketing/CTASection";
import { productAreas } from "@/content/homepage";

export const metadata: Metadata = {
  title: "Produit",
  description: "Contenu structure, workflow editorial, roles et mediatheque securisee.",
};

export default function ProductPage() {
  return (
    <>
      <section className="mx-auto max-w-3xl px-4 py-16 text-center sm:px-6 sm:py-20">
        <SectionHeading
          eyebrow="Produit"
          title="Une plateforme pensee pour la publication collaborative"
          description="Bindora organise le contenu, les roles et le processus de validation d une organisation dans un seul espace coherent."
          align="center"
        />
      </section>

      <section className="mx-auto max-w-6xl space-y-16 px-4 pb-20 sm:px-6">
        {productAreas.map((area, index) => (
          <FeatureNarrative
            key={area.title}
            area={area}
            reverse={index % 2 === 1}
            visual={
              <ProductMockup
                title="Programme culturel - octobre"
                status={["draft", "in_review", "approved", "scheduled"][index]}
                organization="Centre de Formation Numerique"
              />
            }
          />
        ))}
      </section>

      <section className="mx-auto max-w-6xl px-4 pb-20 sm:px-6">
        <CTASection
          title="Decouvrez comment votre contenu serait structure."
          description="Explorez une organisation de demonstration pour voir le produit en situation reelle."
          primaryLabel="Explorer la demo"
          primaryHref="/contact"
        />
      </section>
    </>
  );
}
