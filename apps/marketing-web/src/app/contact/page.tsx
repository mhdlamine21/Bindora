import type { Metadata } from "next";
import { SectionHeading } from "@/components/marketing/SectionHeading";
import { ContactForm } from "@/components/marketing/ContactForm";

export const metadata: Metadata = {
  title: "Contact",
  description: "Explorer une demonstration ou poser une question a l equipe Bindora.",
};

export default function ContactPage() {
  return (
    <section className="mx-auto max-w-xl px-4 py-16 sm:px-6 sm:py-20">
      <SectionHeading
        eyebrow="Contact"
        title="Parlons de votre organisation"
        description="Decrivez votre besoin, nous revenons vers vous pour organiser une demonstration."
      />
      <div className="mt-8">
        <ContactForm />
      </div>
    </section>
  );
}
