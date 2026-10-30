import type { Metadata } from "next";
import { SectionHeading } from "@/components/marketing/SectionHeading";

export const metadata: Metadata = {
  title: "Conditions Générales d'Utilisation",
  description: "Conditions régissant l'utilisation de la plateforme CMS multi-tenant Bindora.",
};

export default function TermsPage() {
  return (
    <section className="mx-auto max-w-4xl px-4 py-16 sm:px-6 sm:py-20 prose prose-slate dark:prose-invert">
      <SectionHeading eyebrow="Cadre Légal" title="Conditions Générales d'Utilisation" />
      <p className="text-xs text-text-muted mt-2">
        Dernière mise à jour : 30 Octobre 2026 • Version 2.1 (Production Ready)
      </p>

      <h2>1. Objet et Champ d&apos;Application</h2>
      <p>
        Les présentes Conditions Générales d&apos;Utilisation (ci-après &laquo; CGU &raquo;) ont pour objet de
        définir les modalités et conditions dans lesquelles la plateforme <strong>Bindora</strong> met à disposition
        des organisations (associations, ONG, établissements scolaires, médias et entreprises) son service de CMS
        collaboratif en ligne, et les règles d&apos;accès et d&apos;usage applicables à tout utilisateur.
      </p>

      <h2>2. Architecture Multi-Tenant et Isolation des Données</h2>
      <p>
        Bindora fonctionne sur une architecture multi-tenant stricte. Chaque organisation cliente bénéficie d&apos;un
        espace logique hermétiquement cloisonné. Les contenus, médias, membres et historiques éditoriaux d&apos;une
        organisation ne peuvent en aucun cas être consultés, indexés ou modifiés par une autre organisation.
      </p>

      <h2>3. Comptes Utilisateurs et Sécurité des Accès</h2>
      <p>
        L&apos;accès aux fonctionnalités d&apos;administration nécessite la création d&apos;un compte personnel. L&apos;utilisateur
        s&apos;engage à fournir des informations exactes et à préserver la stricte confidentialité de ses identifiants.
        Toute connexion effectuée au moyen des identifiants d&apos;un utilisateur est réputée avoir été réalisée par
        celui-ci. En cas de perte ou de compromission de mot de passe, l&apos;utilisateur doit immédiatement réinitialiser ses
        identifiants ou alerter l&apos;administrateur de son organisation.
      </p>

      <h2>4. Rôles et Workflow Éditorial Collaboratif</h2>
      <p>
        La plateforme applique un principe de relecture et de validation préalable avant toute publication :
      </p>
      <ul>
        <li><strong>Auteur (author) :</strong> Rédige les contenus et téléverse des médias associés. Ne peut pas publier directement.</li>
        <li><strong>Relecteur (reviewer) :</strong> Vérifie, commente, demande des corrections ou valide la conformité du contenu.</li>
        <li><strong>Éditeur (editor) :</strong> Valide, planifie et ordonne la mise en ligne des contenus approuvés.</li>
        <li><strong>Administrateur d&apos;organisation (organization_admin) :</strong> Gère les membres, attribue les rôles, configure les sous-domaines et les paramètres de gouvernance.</li>
      </ul>
      <p>
        L&apos;organisation cliente assume l&apos;entière responsabilité éditoriale des contenus validés et publiés sur
        son portail public dédié.
      </p>

      <h2>5. Propriété Intellectuelle et Licence Technique</h2>
      <p>
        <strong>Contenus du client :</strong> L&apos;organisation cliente demeure l&apos;unique et exclusive propriétaire de tous
        les textes, photographies, documents et données qu&apos;elle intègre sur la plateforme. Bindora n&apos;acquiert aucun droit
        de propriété sur ces contenus. L&apos;organisation concède à Bindora une licence mondiale, non-exclusive et gratuite
        ayant pour unique objet l&apos;hébergement technique, l&apos;indexation interne et la diffusion publique selon les réglages définis.
      </p>
      <p>
        <strong>Plateforme Bindora :</strong> Le code source, l&apos;architecture logicielle, les interfaces graphiques, logos,
        marques et composants de Bindora sont protégés par le droit de la propriété intellectuelle. Le code open-source est
        régie par les termes de la licence MIT.
      </p>

      <h2>6. Usages Prohibés</h2>
      <p>Il est formellement interdit d&apos;utiliser Bindora pour :</p>
      <ul>
        <li>Publier ou transmettre des contenus illicites, haineux, diffamatoires, discriminatoires ou violents.</li>
        <li>Porter atteinte aux droits d&apos;auteur, marques ou secrets industriels de tiers.</li>
        <li>Introduire des virus, codes malveillants, ou tenter de contourner les mécanismes de sécurité et d&apos;isolation des tenants.</li>
        <li>Mener des attaques en déni de service (DoS/DDoS) ou du scraping abusif des interfaces de gestion.</li>
      </ul>

      <h2>7. Disponibilité et Engagements de Service (SLA)</h2>
      <p>
        Bindora s&apos;efforce de maintenir une accessibilité continue de la plateforme avec un objectif de disponibilité
        mensuelle de 99,5%, hors périodes de maintenance programmée. Les opérations de maintenance critique sont notifiées
        avec un préavis raisonnable.
      </p>

      <h2>8. Responsabilité et Garanties</h2>
      <p>
        Bindora est soumise à une obligation de moyens. Bindora ne saurait être tenue pour responsable des préjudices
        indirects, pertes d&apos;exploitation ou altération fortuite de données résultant d&apos;un cas de force majeure, d&apos;une faute de
        l&apos;utilisateur ou d&apos;une interruption des réseaux de télécommunication.
      </p>

      <h2>9. Résiliation et Réversibilité</h2>
      <p>
        L&apos;organisation cliente peut cesser d&apos;utiliser le service à tout moment. Sur demande auprès du support, ou directement
        depuis l&apos;interface d&apos;administration, l&apos;organisation peut exporter l&apos;intégralité de ses contenus et métadonnées dans un
        format ouvert (JSON / HTML standardisé) avant la clôture définitive de son espace.
      </p>

      <h2>10. Droit Applicable et Règlement des Différends</h2>
      <p>
        Les présentes CGU sont régies par le droit sénégalais et conformes aux standards internationaux du commerce électronique.
        En cas de litige relatif à leur interprétation ou exécution, les parties s&apos;engagent à rechercher préalablement une solution
        amiable. À défaut d&apos;accord amiable sous un délai de trente (30) jours, compétence expresse est attribuée au Tribunal de
        Commerce compétent.
      </p>
    </section>
  );
}
