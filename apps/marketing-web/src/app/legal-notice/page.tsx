import type { Metadata } from "next";
import { SectionHeading } from "@/components/marketing/SectionHeading";

export const metadata: Metadata = { title: "Mentions legales" };

export default function LegalNoticePage() {
  return (
    <section className="mx-auto max-w-2xl px-4 py-16 sm:px-6 sm:py-20 prose prose-slate">
      <SectionHeading eyebrow="Legal" title="Mentions legales" />
      <h2>Editeur</h2>
      <p>[Nom, forme juridique, adresse a completer]</p>
      <h2>Hebergeur</h2>
      <p>[A completer]</p>
      <h2>Contact</h2>
      <p>[A completer]</p>
    </section>
  );
}
