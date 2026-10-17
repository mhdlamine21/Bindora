import type { Metadata } from "next";

export const metadata: Metadata = {
  title: "Conditions generales d utilisation",
};

export default function TermsPage() {
  return (
    <main className="mx-auto max-w-2xl px-4 py-12 prose prose-slate">
      <h1>Conditions generales d utilisation</h1>
      <p className="text-sm text-slate-500">Version : [A COMPLETER] - Entree en vigueur : [A COMPLETER]</p>

      <h2>Objet</h2>
      <p>Bindora est une plateforme de creation, relecture et publication de contenus.</p>

      <h2>Inscription et securite du compte</h2>
      <p>
        Vous etes responsable de l exactitude de vos informations et de la confidentialite
        de vos identifiants.
      </p>

      <h2>Contenu interdit</h2>
      <p>
        Est interdit tout contenu illicite, diffamatoire, haineux, frauduleux, violent, en
        violation de droits d auteur, ou contenant un logiciel malveillant.
      </p>

      <h2>Propriete du contenu</h2>
      <p>
        Votre organisation conserve ses droits sur son contenu, dans les limites
        applicables. Bindora recoit une licence technique limitee pour heberger, traiter
        et diffuser ce contenu selon vos reglages.
      </p>

      <h2>Disponibilite du service</h2>
      <p>Le service est fourni avec une disponibilite raisonnable, sans garantie de 100%.</p>

      <h2>Limitation de responsabilite</h2>
      <p>[A FAIRE VALIDER PAR UN JURISTE]</p>

      <h2>Droit applicable</h2>
      <p>[A FAIRE VALIDER]</p>

      <h2>Contact</h2>
      <p>[A COMPLETER]</p>
    </main>
  );
}
