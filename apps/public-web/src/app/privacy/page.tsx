import type { Metadata } from "next";

export const metadata: Metadata = {
  title: "Politique de confidentialite",
};

export default function PrivacyPage() {
  return (
    <main className="mx-auto max-w-2xl px-4 py-12 prose prose-slate">
      <h1>Politique de confidentialite</h1>
      <p className="text-sm text-slate-500">Derniere mise a jour : [A COMPLETER]</p>

      <h2>Responsable du traitement</h2>
      <p>[A COMPLETER - identite, adresse, e-mail juridique]</p>

      <h2>Contact donnees personnelles</h2>
      <p>[A COMPLETER - contact ou DPO si designe]</p>

      <h2>Categories de donnees collectees</h2>
      <p>Nom, adresse e-mail, contenu que vous publiez via votre organisation.</p>

      <h2>Finalites</h2>
      <p>Creation de compte, fourniture du service, securite, support.</p>

      <h2>Destinataires et sous traitants</h2>
      <p>[A COMPLETER - hebergeur, e-mail, stockage, analytics eventuels]</p>

      <h2>Duree de conservation</h2>
      <p>[A COMPLETER - duree reelle par categorie de donnee]</p>

      <h2>Transferts internationaux</h2>
      <p>[A COMPLETER si applicable]</p>

      <h2>Vos droits</h2>
      <p>
        Vous disposez d un droit d acces, de rectification, d opposition et de suppression
        selon le cadre applicable. Pour exercer vos droits, utilisez notre{" "}
        <a href="/privacy-request">formulaire de demande</a> ou contactez [A COMPLETER].
        Certaines demandes peuvent necessiter une verification d identite proportionnee.
      </p>

      <p className="text-sm text-slate-500">
        Voir aussi notre <a href="/cookies">politique cookies</a>.
      </p>
    </main>
  );
}
