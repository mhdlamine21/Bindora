import type { Metadata } from "next";
import { SectionHeading } from "@/components/marketing/SectionHeading";

export const metadata: Metadata = {
  title: "A propos",
  description: "Origine, mission et vision produit de Bindora.",
};

export default function AboutPage() {
  return (
    <section className="mx-auto max-w-2xl px-4 py-16 sm:px-6 sm:py-20">
      <SectionHeading eyebrow="A propos" title="Pourquoi Bindora existe" />

      <div className="mt-6 space-y-5 text-sm leading-relaxed text-text-slate">
        <p>
          Bindora est ne d un constat simple : beaucoup d organisations publient du contenu
          important, souvent sans processus clair de relecture, avec des fichiers qui
          circulent par e-mail ou messagerie, et une difficulte a savoir qui a valide quoi.
        </p>
        <p>
          Le produit est concu au Senegal, pense pour des structures qui n ont pas toujours
          une equipe technique dediee : ecoles, associations, medias locaux, petites
          institutions. L ambition reste neanmoins internationale : les memes besoins de
          structure editoriale existent partout.
        </p>
        <p>
          Bindora n essaie pas de remplacer les grands CMS existants. Le produit se
          concentre sur un probleme precis : rendre la publication collaborative fiable,
          avec des roles clairs et une validation avant diffusion.
        </p>
        <p className="text-text-muted">
          Ce site presente un produit en developpement actif. Certaines pages decrivent des
          fonctionnalites prevues plutot que deja disponibles, toujours indique clairement.
        </p>
      </div>
    </section>
  );
}
