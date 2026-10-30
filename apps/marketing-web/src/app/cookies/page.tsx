import type { Metadata } from "next";
import { SectionHeading } from "@/components/marketing/SectionHeading";

export const metadata: Metadata = {
  title: "Politique des Cookies & Traceurs",
  description: "Détail des cookies techniques et préférences utilisés par Bindora CMS.",
};

export default function CookiesPage() {
  return (
    <section className="mx-auto max-w-4xl px-4 py-16 sm:px-6 sm:py-20 prose prose-slate dark:prose-invert">
      <SectionHeading eyebrow="Confidentialité Numérique" title="Politique relative aux Cookies" />
      <p className="text-xs text-text-muted mt-2">
        Dernière mise à jour : 30 Octobre 2026 • Conformité Directives ePrivacy &amp; RGPD
      </p>

      <h2>1. Qu&apos;est-ce qu&apos;un cookie ?</h2>
      <p>
        Un cookie est un petit fichier texte déposé sur votre terminal (ordinateur, tablette ou smartphone) lors de la
        visite d&apos;un site web. Il permet au site de mémoriser vos actions et préférences (identifiant de session, langue,
        thème d&apos;affichage) pendant une période donnée.
      </p>

      <h2>2. Notre Philosophie : Aucun Traceur Publicitaire Tiers</h2>
      <p>
        Bindora applique une politique stricte de respect de la vie privée : <strong>aucun cookie publicitaire, aucun
        traceur de monétisation et aucun outil invasif de profilage comportemental n&apos;est intégré sur la plateforme</strong>.
      </p>

      <h2>3. Inventaire des Cookies Déposés</h2>
      <p>Voici la liste exhaustive et transparente des témoins de connexion utilisés sur Bindora :</p>

      <div className="overflow-x-auto not-prose my-6">
        <table className="w-full text-xs text-left border border-slate-200 dark:border-slate-800 rounded-xl overflow-hidden">
          <thead className="bg-slate-100 dark:bg-slate-800 text-slate-700 dark:text-slate-300">
            <tr>
              <th className="p-3">Nom du cookie</th>
              <th className="p-3">Catégorie</th>
              <th className="p-3">Rôle et Finalité</th>
              <th className="p-3">Durée de vie</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-slate-200 dark:divide-slate-800">
            <tr>
              <td className="p-3 font-mono text-indigo-600 dark:text-indigo-400 font-bold">bindora_session</td>
              <td className="p-3 font-semibold text-emerald-600 dark:text-emerald-400">Strictement Nécessaire</td>
              <td className="p-3">Maintien sécurisé de la session d&apos;authentification de l&apos;utilisateur (cookie HTTP-only crypté)</td>
              <td className="p-3">24 heures ou fermeture de session</td>
            </tr>
            <tr>
              <td className="p-3 font-mono text-indigo-600 dark:text-indigo-400 font-bold">XSRF-TOKEN</td>
              <td className="p-3 font-semibold text-emerald-600 dark:text-emerald-400">Strictement Nécessaire</td>
              <td className="p-3">Protection contre les attaques par falsification de requête intersites (Cross-Site Request Forgery)</td>
              <td className="p-3">Session navigateur</td>
            </tr>
            <tr>
              <td className="p-3 font-mono text-indigo-600 dark:text-indigo-400 font-bold">bindora_cookie_consent</td>
              <td className="p-3 font-semibold text-blue-600 dark:text-blue-400">Préférences</td>
              <td className="p-3">Enregistre l&apos;état de votre choix sur le bandeau de consentement</td>
              <td className="p-3">6 mois</td>
            </tr>
            <tr>
              <td className="p-3 font-mono text-indigo-600 dark:text-indigo-400 font-bold">bindora-theme</td>
              <td className="p-3 font-semibold text-blue-600 dark:text-blue-400">Préférences</td>
              <td className="p-3">Mémorise votre préférence d&apos;affichage graphique (mode sombre ou clair)</td>
              <td className="p-3">12 mois</td>
            </tr>
          </tbody>
        </table>
      </div>

      <h2>4. Gestion et Retrait du Consentement</h2>
      <p>
        Les cookies strictement nécessaires au fonctionnement et à la sécurité du service ne peuvent être désactivés
        sans altérer le fonctionnement de la plateforme (authentification Sanctum et protection CSRF).
      </p>
      <p>
        Vous pouvez à tout moment rouvrir la modale de configuration des cookies en cliquant sur le lien{" "}
        <strong>&laquo; Préférences cookies &raquo;</strong> disponible en pied de page sur l&apos;ensemble de nos applications.
      </p>
    </section>
  );
}
