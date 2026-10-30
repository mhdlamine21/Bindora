import type { Metadata } from "next";

export const metadata: Metadata = {
  title: "Mentions Légales",
  description: "Mentions légales et informations éditoriales du portail public.",
};

export default function LegalNoticePage() {
  return (
    <main className="mx-auto max-w-3xl px-4 py-16 prose prose-slate dark:prose-invert">
      <h1>Mentions Légales</h1>
      <p className="text-xs text-slate-500">
        En vigueur au 30 Octobre 2026 • Portail Propulsé par Bindora CMS
      </p>

      <h2>1. Éditeur du Portail</h2>
      <p>
        Ce portail web est administré et mis à disposition par l&apos;organisation cliente enregistrée sur la
        plateforme Bindora CMS. L&apos;organisation est responsable de la ligne éditoriale, des textes, documents et
        visuels publiés.
      </p>

      <h2>2. Hébergement Technique</h2>
      <p>
        L&apos;infrastructure d&apos;hébergement et les bases de données sont fournies par <strong>Bindora Platform</strong>,
        opérant sur des infrastructures cloud situées dans l&apos;Union Européenne (Hetzner Online GmbH / OVHcloud SAS).
      </p>

      <h2>3. Propriété Intellectuelle</h2>
      <p>
        Les articles, logos et photographies publiés appartiennent exclusivement à leurs auteurs et à l&apos;organisation
        éditrice. Le moteur CMS et son interface sont régis par la licence logicielle MIT.
      </p>

      <h2>4. Signalement de Contenu Illicite</h2>
      <p>
        Pour signaler tout contenu présumé illicite ou portant atteinte à vos droits, vous pouvez contacter l&apos;équipe de
        modération technique à l&apos;adresse suivante :{" "}
        <a href="mailto:abuse@bindora.app">abuse@bindora.app</a>.
      </p>
    </main>
  );
}
