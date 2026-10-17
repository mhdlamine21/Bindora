import type { Metadata } from "next";
import { SectionHeading } from "@/components/marketing/SectionHeading";

export const metadata: Metadata = { title: "Politique de confidentialite" };

export default function PrivacyPage() {
  return (
    <section className="mx-auto max-w-2xl px-4 py-16 sm:px-6 sm:py-20 prose prose-slate">
      <SectionHeading eyebrow="Legal" title="Politique de confidentialite" />
      <p className="text-sm text-text-muted">Derniere mise a jour : [a completer]</p>

      <h2>Responsable du traitement</h2>
      <p>[Nom de l entreprise a completer]</p>

      <h2>Contact donnees personnelles</h2>
      <p>[Adresse e-mail a completer]</p>

      <h2>Hebergement</h2>
      <p>[Hebergeur a completer]</p>

      <h2>Donnees collectees via ce site</h2>
      <p>Les informations saisies dans le formulaire de contact : nom, e-mail, organisation, message.</p>

      <h2>Vos droits</h2>
      <p>
        Vous disposez d un droit d acces, de rectification et de suppression selon le cadre
        applicable. Contactez [a completer].
      </p>
    </section>
  );
}
