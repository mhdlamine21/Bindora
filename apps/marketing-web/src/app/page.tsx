import { SectionHeading } from "@/components/marketing/SectionHeading";
import { Button } from "@/components/ui/Button";
import { ProductMockup } from "@/components/product/ProductMockup";
import { WorkflowVisual } from "@/components/marketing/WorkflowVisual";
import { ContentCard } from "@/components/marketing/ContentCard";
import { RoleCard } from "@/components/marketing/RoleCard";
import { FeatureNarrative } from "@/components/marketing/FeatureNarrative";
import { TestimonialPlaceholder } from "@/components/marketing/TestimonialPlaceholder";
import { CTASection } from "@/components/marketing/CTASection";
import { messyReality, teamScenarios, productAreas } from "@/content/homepage";

export default function HomePage() {
  return (
    <>
      {/* A. hero : promesse concrete + vraie interaction produit */}
      <section className="mx-auto grid max-w-6xl items-center gap-10 px-4 py-16 sm:px-6 sm:py-24 lg:grid-cols-2 lg:gap-16">
        <div>
          <SectionHeading
            eyebrow="Bindora CMS"
            title="Creez, validez et publiez vos contenus en confiance."
            description="Bindora structure la collaboration editoriale de votre organisation, du brouillon jusqu a la publication, sans rien perdre en chemin."
          />
          <div className="mt-8 flex flex-wrap gap-3">
            <Button href="/contact">Explorer la demo</Button>
            <Button href="/workflow" variant="secondary">
              Decouvrir le workflow
            </Button>
          </div>
        </div>

        <div className="flex justify-center lg:justify-end">
          <ProductMockup
            title="Rentree scolaire 2027"
            status="published"
            organization="Institut Demo Thies"
            reviewComment="Revision demandee par Awa Ndiaye - 2 commentaires en attente"
            scheduledLabel="Publication programmee pour le 12 octobre a 09:00"
          />
        </div>
      </section>

      {/* B. realite desordonnee, narration visuelle plutot que card grid de pain points */}
      <section className="mx-auto max-w-6xl px-4 py-16 sm:px-6">
        <SectionHeading
          eyebrow="Le probleme"
          title="Le bon contenu ne devrait jamais se perdre entre brouillons, messages, fichiers et personnes."
          description="Avant Bindora, l information circule, mais la decision de publier reste floue."
        />
        <div className="mt-8 grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
          {messyReality.map((item) => (
            <ContentCard key={item.source} item={item} />
          ))}
        </div>
      </section>

      {/* C. workflow bindora, cycle complet visualise */}
      <section className="bg-surface-light py-16">
        <div className="mx-auto max-w-6xl px-4 sm:px-6">
          <SectionHeading
            eyebrow="Le workflow Bindora"
            title="Un cycle editorial clair, du premier mot a la publication"
            align="center"
          />
          <div className="mt-10">
            <WorkflowVisual activeKey="published" />
          </div>
        </div>
      </section>

      {/* D. domaines produits, narration alternee plutot que grille d icones */}
      <section className="mx-auto max-w-6xl space-y-16 px-4 py-20 sm:px-6">
        {productAreas.map((area, index) => (
          <FeatureNarrative
            key={area.title}
            area={area}
            reverse={index % 2 === 1}
            visual={
              <ProductMockup
                title={index === 2 ? "Photo de couverture" : "Annonce - recrutement"}
                status={index === 0 ? "in_review" : index === 1 ? "approved" : "draft"}
                organization="Association Jappo"
                missingAltText={index === 2}
              />
            }
          />
        ))}
      </section>

      {/* E. scenarios d equipes, concrets et specifiques */}
      <section className="bg-surface-light py-16">
        <div className="mx-auto max-w-6xl px-4 sm:px-6">
          <SectionHeading
            eyebrow="Pour toutes les equipes"
            title="Chaque role garde une vue claire sur ce qui lui revient"
            align="center"
          />
          <div className="mt-10 grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
            {teamScenarios.map((scenario) => (
              <RoleCard key={scenario.role} scenario={scenario} />
            ))}
          </div>
        </div>
      </section>

      {/* F. confiance et securite, sobre, sans promesse excessive */}
      <section className="mx-auto max-w-6xl px-4 py-16 sm:px-6">
        <SectionHeading
          eyebrow="Confiance"
          title="Des fondations pensees pour la securite des contenus"
          description="Chaque organisation est isolee, chaque action est tracee, chaque droit est verifie avant d etre accorde."
        />
      </section>

      {/* G. preuve humaine honnete */}
      <section className="mx-auto max-w-6xl px-4 pb-16 sm:px-6">
        <div className="grid gap-4 sm:grid-cols-2">
          <TestimonialPlaceholder
            context="Organisation de demonstration - centre de formation"
            note="Concu avec les realites editoriales d une equipe de communication en tete : relecture, delais, approbations."
          />
          <TestimonialPlaceholder
            context="Organisation de demonstration - media local"
            note="Pense pour une publication bilingue, avec un statut de traduction visible a chaque etape."
          />
        </div>
      </section>

      {/* H. cta final honnete */}
      <section className="mx-auto max-w-6xl px-4 pb-20 sm:px-6">
        <CTASection
          title="Commencez avec une organisation de demonstration."
          description="Explorez Bindora avec des donnees fictives, sans engagement, pour voir comment vos contenus pourraient etre structures."
          primaryLabel="Explorer la demo"
          primaryHref="/contact"
        />
      </section>
    </>
  );
}
