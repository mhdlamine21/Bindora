import type { Metadata } from "next";
import { SectionHeading } from "@/components/marketing/SectionHeading";

export const metadata: Metadata = { title: "Cookies" };

export default function CookiesPage() {
  return (
    <section className="mx-auto max-w-2xl px-4 py-16 sm:px-6 sm:py-20 prose prose-slate">
      <SectionHeading eyebrow="Legal" title="Politique cookies" />
      <p>
        Ce site vitrine n utilise que des cookies strictement necessaires a son
        fonctionnement. Aucun cookie de mesure d audience ou publicitaire n est depose a ce
        jour.
      </p>
      <p>
        Les applications Bindora elles-memes (sites publics des organisations clientes)
        disposent de leur propre gestion du consentement, voir la documentation produit.
      </p>
    </section>
  );
}
