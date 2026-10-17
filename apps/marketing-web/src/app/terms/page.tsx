import type { Metadata } from "next";
import { SectionHeading } from "@/components/marketing/SectionHeading";

export const metadata: Metadata = { title: "Conditions d utilisation" };

export default function TermsPage() {
  return (
    <section className="mx-auto max-w-2xl px-4 py-16 sm:px-6 sm:py-20 prose prose-slate">
      <SectionHeading eyebrow="Legal" title="Conditions generales d utilisation" />
      <p className="text-sm text-text-muted">Version : [a completer]</p>
      <h2>Objet</h2>
      <p>Ce site presente le produit Bindora CMS, sans transaction commerciale active.</p>
      <h2>Limitation de responsabilite</h2>
      <p>[A faire valider par un juriste]</p>
      <h2>Droit applicable</h2>
      <p>[A faire valider]</p>
    </section>
  );
}
