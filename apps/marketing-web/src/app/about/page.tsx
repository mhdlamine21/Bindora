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
          Bindora est né d un besoin concret et récurrent chez les créateurs, développeurs et entreprises :
          la gestion et la publication de contenus (blogs d actualités, articles thématiques, annonces, documentation)
          sans avoir à ouvrir un éditeur de code, modifier des fichiers Markdown ni déclencher un redéploiement
          technique à chaque nouvel article.
        </p>
        <p>
          L architecture multi-tenant a été conçue pour accueillir tous les profils : des créateurs indépendants
          qui lancent leur blog, des petites et moyennes entreprises (PME), des écoles, des associations et des plateformes
          spécialisées qui souhaitent gérer et publier du contenu en ligne en toute simplicité.
        </p>
        <p>
          Bindora propose aujourd hui deux approches complémentaires :
        </p>
        <ul className="list-disc pl-5 space-y-2">
          <li>
            <strong>Le portail public clé-en-main :</strong> un site web prêt à l emploi avec gestion RGPD des cookies
            et design responsive pour les structures qui n ont pas d équipe technique dédiée.
          </li>
          <li>
            <strong>L API Headless universelle :</strong> pour les développeurs qui ont déjà leur propre frontend
            (Next.js, Astro, Nuxt, React Native) et souhaitent consommer leurs contenus publiés via une API REST sécurisée,
            tout en profitant d un studio d administration ergonomique (TipTap, workflow de relecture, médiathèque S3).
          </li>
        </ul>
        <p>
          Conçu au Sénégal avec des exigences logicielles et de sécurité internationales, Bindora rend la publication
          collaborative fiable, transparente et accessible à tous.
        </p>
        <p className="text-text-muted">
          Ce site présente un produit en développement actif. Certaines fonctionnalités avancées sont décrites au fur
          et à mesure de leur déploiement.
        </p>
      </div>
    </section>
  );
}
