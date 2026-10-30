import type { Metadata } from "next";
import { SectionHeading } from "@/components/marketing/SectionHeading";

export const metadata: Metadata = {
  title: "Mentions Légales",
  description: "Mentions légales, éditeur et hébergeur de la plateforme Bindora CMS.",
};

export default function LegalNoticePage() {
  return (
    <section className="mx-auto max-w-4xl px-4 py-16 sm:px-6 sm:py-20 prose prose-slate dark:prose-invert">
      <SectionHeading eyebrow="Informations Légales" title="Mentions Légales" />
      <p className="text-xs text-text-muted mt-2">
        En vigueur au 30 Octobre 2026 • Conformité LCEN &amp; Code du Numérique
      </p>

      <h2>1. Éditeur de la Plateforme</h2>
      <p>
        Le site internet et l&apos;application SaaS <strong>Bindora CMS</strong> sont édités et développés par :
      </p>
      <ul>
        <li><strong>Dénomination :</strong> Bindora Studio (Projet Open-Source &amp; Plateforme SaaS)</li>
        <li><strong>Fondateur &amp; Lead Architecte :</strong> Projet Portfolio Ingénierie Logicielle</li>
        <li><strong>Siège :</strong> Dakar / Thiès, Sénégal</li>
        <li><strong>Adresse de contact :</strong> <a href="mailto:contact@bindora.app">contact@bindora.app</a></li>
        <li><strong>Directeur de la publication :</strong> L&apos;équipe de développement Bindora</li>
      </ul>

      <h2>2. Hébergement de l&apos;Infrastructure</h2>
      <p>
        Les serveurs d&apos;hébergement de la plateforme (API, bases de données MySQL, cache Redis, stockage d&apos;objets S3 MinIO et applications Next.js) sont hébergés par :
      </p>
      <ul>
        <li><strong>Hébergeur Cloud :</strong> Hetzner Online GmbH / OVHcloud SAS</li>
        <li><strong>Localisation des centres de données :</strong> Union Européenne (Falkenstein, Nuremberg, Francfort ou Gravelines)</li>
        <li><strong>Certificats SSL/TLS :</strong> Émis par l&apos;autorité de certification <em>Let&apos;s Encrypt</em></li>
      </ul>

      <h2>3. Propriété Intellectuelle et Droits d&apos;Auteur</h2>
      <p>
        L&apos;ensemble des éléments composant l&apos;architecture de Bindora (code source, algorithmes de machine à états,
        ergonomie, composants d&apos;interface, logos vectoriels) sont protégés au titre du droit d&apos;auteur.
      </p>
      <p>
        Le code source ouvert du projet est distribué sous <strong>Licence MIT</strong>, permettant l&apos;étude,
        l&apos;audit et la réutilisation dans le respect des termes de la licence.
      </p>

      <h2>4. Données Personnelles et Cookies</h2>
      <p>
        Pour consulter le détail de nos engagements en matière de protection des données, vous pouvez vous référer à notre{" "}
        <a href="/privacy">Politique de Confidentialité</a> ainsi qu&apos;à notre{" "}
        <a href="/cookies">Politique relative aux Cookies</a>.
      </p>
    </section>
  );
}
