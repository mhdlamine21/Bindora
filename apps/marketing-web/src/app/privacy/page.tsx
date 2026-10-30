import type { Metadata } from "next";
import { SectionHeading } from "@/components/marketing/SectionHeading";

export const metadata: Metadata = {
  title: "Politique de Confidentialité & RGPD",
  description: "Engagement de Bindora en matière de protection des données personnelles (RGPD & Loi 2008-12).",
};

export default function PrivacyPage() {
  return (
    <section className="mx-auto max-w-4xl px-4 py-16 sm:px-6 sm:py-20 prose prose-slate dark:prose-invert">
      <SectionHeading eyebrow="Protection des Données" title="Politique de Confidentialité" />
      <p className="text-xs text-text-muted mt-2">
        Dernière mise à jour : 30 Octobre 2026 • Conforme RGPD (UE 2016/679) &amp; Loi n° 2008-12 (Sénégal)
      </p>

      <h2>1. Responsable du Traitement</h2>
      <p>
        Les données personnelles collectées dans le cadre de l&apos;utilisation de Bindora sont traitées par l&apos;équipe
        éditrice de Bindora CMS, agissant en qualité de Responsable de Traitement pour la plateforme SaaS.
      </p>
      <p>
        Pour toute question relative à la protection de vos données, vous pouvez contacter notre Délégué à la Protection
        des Données (DPO) :<br />
        <strong>Courriel :</strong> <a href="mailto:privacy@bindora.app">privacy@bindora.app</a><br />
        <strong>Adresse postale :</strong> Bindora CMS Project, Dakar / Thiès, Sénégal.
      </p>

      <h2>2. Données Collectées et Modalités de Collecte</h2>
      <p>Nous veillons au principe de minimisation des données. Nous collectons exclusivement :</p>
      <ul>
        <li>
          <strong>Données de compte et d&apos;authentification :</strong> Nom, prénom, adresse e-mail professionnelle, mot de passe
          haché de manière sécurisée (algorithme bcrypt), rôle au sein de l&apos;organisation.
        </li>
        <li>
          <strong>Données de navigation et techniques :</strong> Adresse IP, type et version de navigateur, système d&apos;exploitation,
          horodatages de connexion et journaux d&apos;audit des actions éditoriales.
        </li>
        <li>
          <strong>Métadonnées des contenus et fichiers téléversés :</strong> Noms des auteurs, dates de soumission et de relecture,
          métadonnées des fichiers multimédias stockés sur MinIO/S3.
        </li>
      </ul>

      <h2>3. Bases Légales et Finalités des Traitements</h2>
      <div className="overflow-x-auto not-prose my-6">
        <table className="w-full text-xs text-left border border-slate-200 dark:border-slate-800 rounded-xl overflow-hidden">
          <thead className="bg-slate-100 dark:bg-slate-800 text-slate-700 dark:text-slate-300">
            <tr>
              <th className="p-3">Finalité du traitement</th>
              <th className="p-3">Base légale (RGPD art. 6)</th>
              <th className="p-3">Durée de conservation</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-slate-200 dark:divide-slate-800">
            <tr>
              <td className="p-3">Gestion des comptes et authentification Sanctum</td>
              <td className="p-3">Exécution du contrat (CGU)</td>
              <td className="p-3">Durée de l&apos;adhésion + 1 an d&apos;archivage</td>
            </tr>
            <tr>
              <td className="p-3">Gestion du workflow éditorial et attribution des articles</td>
              <td className="p-3">Exécution du contrat</td>
              <td className="p-3">Tant que l&apos;organisation maintient son compte</td>
            </tr>
            <tr>
              <td className="p-3">Journaux de sécurité et traçabilité des modifications</td>
              <td className="p-3">Intérêt légitime (Sécurité)</td>
              <td className="p-3">12 mois glissants</td>
            </tr>
            <tr>
              <td className="p-3">Préférences d&apos;affichage (mode sombre, langue)</td>
              <td className="p-3">Consentement / Intérêt légitime</td>
              <td className="p-3">12 mois (stockage local navigateur)</td>
            </tr>
          </tbody>
        </table>
      </div>

      <h2>4. Sous-Traitants Techniques et Emplacement des Données</h2>
      <p>
        Afin d&apos;assurer le fonctionnement sécurisé du service, Bindora s&apos;appuie sur des prestataires rigoureusement
        sélectionnés et engagés dans le respect des normes RGPD :
      </p>
      <ul>
        <li>
          <strong>Hébergement d&apos;infrastructure &amp; Base de données :</strong> Serveurs sécurisés en Union Européenne
          (Hetzner Online GmbH / OVH SAS) garantissant l&apos;absence de transfert illégal hors de l&apos;espace économique sécurisé.
        </li>
        <li>
          <strong>Stockage d&apos;objets multimédias :</strong> Cluster MinIO / S3 autohébergé avec chiffrement des données au repos
          et URL d&apos;accès signées à durée de validité limitée.
        </li>
        <li>
          <strong>Courriels transactionnels :</strong> Serveurs SMTP sécurisés avec protocoles TLS et DKIM/SPF.
        </li>
      </ul>

      <h2>5. Vos Droits et Modalités d&apos;Exercice</h2>
      <p>
        Conformément au RGPD et à la législation sénégalaise n° 2008-12, vous disposez des droits fondamentaux suivants :
      </p>
      <ul>
        <li><strong>Droit d&apos;accès :</strong> Obtenir la confirmation que vos données sont traitées et en recevoir une copie.</li>
        <li><strong>Droit de rectification :</strong> Modifier toute information inexacte ou incomplète directement depuis votre profil.</li>
        <li><strong>Droit à l&apos;effacement (&laquo; Droit à l&apos;oubli &raquo;) :</strong> Demander la suppression définitive de vos données personnelles sous réserve d&apos;obligations légales de conservation.</li>
        <li><strong>Droit à la limitation du traitement :</strong> Geler temporairement l&apos;utilisation de vos données en cas de contestation.</li>
        <li><strong>Droit à la portabilité :</strong> Télécharger l&apos;ensemble de vos données dans un format structuré et lisible par machine (JSON/CSV).</li>
        <li><strong>Droit de retrait du consentement :</strong> Modifier vos préférences relatives aux cookies ou aux communications à tout moment.</li>
      </ul>
      <p>
        Pour exercer l&apos;un de ces droits, vous pouvez déposer une demande via notre <em>Privacy Center</em> intégré dans
        l&apos;espace d&apos;administration, ou envoyer un e-mail à :{" "}
        <a href="mailto:privacy@bindora.app">privacy@bindora.app</a>. Nous nous engageons à vous répondre dans un délai maximal
        de trente (30) jours.
      </p>

      <h2>6. Autorités de Contrôle Compétentes</h2>
      <p>
        Si vous estimez, après nous avoir contactés, que vos droits ne sont pas respectés, vous pouvez adresser une
        réclamation auprès de l&apos;autorité compétente :
      </p>
      <ul>
        <li><strong>Au Sénégal :</strong> Commission des Données Personnelles (CDP) - <a href="https://www.cdp.sn" target="_blank" rel="noreferrer">www.cdp.sn</a></li>
        <li><strong>Dans l&apos;Union Européenne :</strong> La CNIL (France) ou l&apos;autorité de protection des données de votre État de résidence.</li>
      </ul>
    </section>
  );
}
