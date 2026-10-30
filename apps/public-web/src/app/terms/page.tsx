import type { Metadata } from "next";

export const metadata: Metadata = {
  title: "Conditions Générales d'Utilisation",
  description: "Conditions d'utilisation du portail public de l'organisation.",
};

export default function TermsPage() {
  return (
    <main className="mx-auto max-w-3xl px-4 py-16 prose prose-slate dark:prose-invert">
      <h1>Conditions Générales d&apos;Utilisation</h1>
      <p className="text-xs text-slate-500">
        En vigueur au 30 Octobre 2026 • Portail Propulsé par Bindora CMS
      </p>

      <h2>1. Objet</h2>
      <p>
        Le présent site public est édité par l&apos;organisation cliente au moyen de l&apos;infrastructure technique
        Bindora CMS. Il a pour finalité la diffusion d&apos;informations institutionnelles, d&apos;articles, d&apos;annonces
        et de contenus vérifiés.
      </p>

      <h2>2. Propriété des Contenus</h2>
      <p>
        L&apos;organisation éditrice est seule propriétaire et responsable des contenus textuels et multimédias
        diffusés sur ce portail. Bindora fournit l&apos;infrastructure d&apos;hébergement technique sans intervenir dans la
        ligne éditoriale de l&apos;organisation.
      </p>

      <h2>3. Règles d&apos;Usage</h2>
      <p>
        Tout visiteur s&apos;engage à respecter les droits de propriété intellectuelle afférents aux contenus consultés.
        La reproduction totale ou partielle des articles sans accord préalable de l&apos;organisation est prohibée.
      </p>

      <h2>4. Données et Vie Privée</h2>
      <p>
        Ce portail public ne dépose aucun traceur publicitaire tiers. Pour toute demande relative à vos données
        personnelles, veuillez consulter notre <a href="/privacy">Politique de Confidentialité</a> ou utiliser la page{" "}
        <a href="/privacy-request">Demande d&apos;exercice de droits RGPD</a>.
      </p>
    </main>
  );
}
