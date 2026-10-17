import type { Metadata } from "next";
import { SectionHeading } from "@/components/marketing/SectionHeading";
import { ResourceCard } from "@/components/marketing/ResourceCard";
import { resources } from "@/content/resources";

export const metadata: Metadata = {
  title: "Ressources",
  description: "Guides et reperes sur les operations editoriales, l accessibilite et la traduction.",
};

export default function ResourcesPage() {
  return (
    <section className="mx-auto max-w-6xl px-4 py-16 sm:px-6 sm:py-20">
      <SectionHeading
        eyebrow="Ressources"
        title="Reperes sur les operations editoriales"
        description="Des guides courts pour structurer la publication de contenu dans votre organisation."
      />

      <div className="mt-10 grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        {resources.map((resource) => (
          <ResourceCard key={resource.title} resource={resource} />
        ))}
      </div>
    </section>
  );
}
