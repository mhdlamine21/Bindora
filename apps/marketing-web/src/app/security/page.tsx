import type { Metadata } from "next";
import { ShieldCheck, Lock, FileClock, UserCheck } from "lucide-react";
import { SectionHeading } from "@/components/marketing/SectionHeading";

export const metadata: Metadata = {
  title: "Securite",
  description: "Isolation des organisations, roles verifies, uploads securises, confidentialite.",
};

const principles = [
  {
    icon: UserCheck,
    title: "Acces verifie a chaque action",
    description:
      "Chaque role (auteur, relecteur, editeur, administrateur) est controle cote serveur avant toute creation, modification ou publication. Le frontend n est jamais la seule protection.",
  },
  {
    icon: Lock,
    title: "Organisations strictement isolees",
    description:
      "Une organisation ne peut jamais acceder aux donnees d une autre, verifie automatiquement a chaque requete, pas seulement a l affichage.",
  },
  {
    icon: ShieldCheck,
    title: "Uploads controles",
    description:
      "Chaque fichier est verifie sur son contenu reel avant stockage, pas seulement sur son extension, avec un nom genere aleatoirement.",
  },
  {
    icon: FileClock,
    title: "Tracabilite des actions sensibles",
    description:
      "Les transitions de workflow et les actions d administration laissent une trace, consultable par les responsables autorises.",
  },
];

export default function SecurityPage() {
  return (
    <>
      <section className="mx-auto max-w-3xl px-4 py-16 text-center sm:px-6 sm:py-20">
        <SectionHeading
          eyebrow="Securite"
          title="Des principes verifiables, pas des promesses"
          description="Nous preferons expliquer precisement ce qui est fait plutot que d afficher un badge de conformite generique."
          align="center"
        />
      </section>

      <section className="mx-auto max-w-5xl gap-x-10 gap-y-12 px-4 pb-20 sm:px-6 sm:grid sm:grid-cols-2">
        {principles.map((principle) => (
          <div key={principle.title} className="mb-10 flex gap-4 sm:mb-0">
            <principle.icon size={22} className="mt-1 shrink-0 text-indigo" aria-hidden="true" />
            <div>
              <h2 className="text-base font-medium text-ink">{principle.title}</h2>
              <p className="mt-1.5 text-sm leading-relaxed text-text-muted">
                {principle.description}
              </p>
            </div>
          </div>
        ))}
      </section>

      <section className="mx-auto max-w-3xl px-4 pb-20 text-center sm:px-6">
        <p className="text-sm text-text-muted">
          Bindora n est pas encore certifie par un organisme externe. Les mentions legales
          completes seront publiees avant toute exploitation commerciale. Voir notre{" "}
          <a href="/privacy" className="underline">
            politique de confidentialite
          </a>
          .
        </p>
      </section>
    </>
  );
}
