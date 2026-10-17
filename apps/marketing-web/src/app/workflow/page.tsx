import type { Metadata } from "next";
import { SectionHeading } from "@/components/marketing/SectionHeading";
import { WorkflowVisual } from "@/components/marketing/WorkflowVisual";
import { ProductMockup } from "@/components/product/ProductMockup";
import { CTASection } from "@/components/marketing/CTASection";

export const metadata: Metadata = {
  title: "Workflow",
  description: "Le cycle de vie complet d un contenu, du brouillon a la publication.",
};

const rules = [
  { role: "Auteur", action: "Redige un brouillon et le soumet en relecture" },
  { role: "Relecteur", action: "Commente, demande des modifications ou approuve" },
  { role: "Editeur", action: "Publie immediatement ou programme la publication" },
  { role: "Administrateur", action: "Archive un contenu publie" },
];

export default function WorkflowPage() {
  return (
    <>
      <section className="mx-auto max-w-3xl px-4 py-16 text-center sm:px-6 sm:py-20">
        <SectionHeading
          eyebrow="Workflow"
          title="Un cycle editorial explicite, pas une suite d e-mails"
          description="Chaque contenu suit un etat verifie a chaque transition. Personne ne publie par accident, personne n attend sans savoir pourquoi."
          align="center"
        />
      </section>

      <section className="mx-auto max-w-6xl px-4 pb-16 sm:px-6">
        <WorkflowVisual activeKey="approved" />
      </section>

      <section className="mx-auto grid max-w-6xl gap-10 px-4 pb-20 sm:px-6 lg:grid-cols-2 lg:items-center">
        <div>
          <h2 className="text-xl font-medium text-ink">Qui peut faire quoi</h2>
          <dl className="mt-6 space-y-5">
            {rules.map((rule) => (
              <div key={rule.role}>
                <dt className="text-sm font-medium text-indigo">{rule.role}</dt>
                <dd className="mt-0.5 text-sm text-text-muted">{rule.action}</dd>
              </div>
            ))}
          </dl>
        </div>

        <div className="flex justify-center">
          <ProductMockup
            title="Communique - assemblee generale"
            status="changes_requested"
            organization="Association Jappo"
            reviewComment="3 commentaires en attente avant resoumission"
          />
        </div>
      </section>

      <section className="mx-auto max-w-6xl px-4 pb-20 sm:px-6">
        <CTASection
          title="Voyez ce workflow applique a vos propres contenus."
          description="Une organisation de demonstration vous attend, avec des exemples deja en cours de relecture."
          primaryLabel="Explorer la demo"
          primaryHref="/contact"
        />
      </section>
    </>
  );
}
