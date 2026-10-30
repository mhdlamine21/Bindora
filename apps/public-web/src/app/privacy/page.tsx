import type { Metadata } from "next";

export const metadata: Metadata = {
  title: "Politique de Confidentialité",
  description: "Politique de protection des données personnelles sur le portail public.",
};

export default function PrivacyPage() {
  return (
    <main className="mx-auto max-w-3xl px-4 py-16 prose prose-slate dark:prose-invert">
      <h1>Politique de Confidentialité</h1>
      <p className="text-xs text-slate-500">
        Dernière mise à jour : 30 Octobre 2026 • Conforme RGPD (UE 2016/679) &amp; Loi n° 2008-12 (Sénégal)
      </p>

      <h2>1. Responsable du Traitement</h2>
      <p>
        Les données personnelles collectées lors de votre navigation sur ce portail sont traitées sous la
        responsabilité conjointe de l&apos;organisation éditrice (Responsable de traitement pour les contenus) et de
        Bindora CMS (Hébergeur technique et opérateur de la plateforme SaaS).
      </p>

      <h2>2. Données Collectées</h2>
      <p>
        Sur ce site public, la collecte de données est minimale : données de connexion techniques (adresse IP,
        horodatage, agent utilisateur) pour la sécurité réseau et données transmises volontairement via le formulaire de
        demande de confidentialité.
      </p>

      <h2>3. Sous-Traitants et Localisation</h2>
      <p>
        L&apos;hébergement des données et fichiers multimédias est assuré au sein de l&apos;Union Européenne (Hetzner Online / OVH)
        avec chiffrement au repos et protocoles SSL/TLS renforcés.
      </p>

      <h2>4. Vos Droits RGPD</h2>
      <p>
        Conformément à la réglementation applicable, vous disposez d&apos;un droit d&apos;accès, de rectification, d&apos;effacement
        et de limitation concernant vos données personnelles.
      </p>
      <p>
        Pour exercer vos droits, vous pouvez renseigner directement notre{" "}
        <a href="/privacy-request" className="font-semibold text-indigo-600 dark:text-indigo-400 underline">
          Formulaire d&apos;exercice des droits RGPD
        </a>{" "}
        ou écrire à <a href="mailto:privacy@bindora.app">privacy@bindora.app</a>.
      </p>

      <p className="text-sm text-slate-500">
        Consultez également notre <a href="/cookies">Politique relative aux cookies</a>.
      </p>
    </main>
  );
}
