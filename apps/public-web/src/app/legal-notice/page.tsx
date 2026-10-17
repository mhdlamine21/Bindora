import type { Metadata } from "next";

export const metadata: Metadata = {
  title: "Mentions legales",
};

export default function LegalNoticePage() {
  return (
    <main className="mx-auto max-w-2xl px-4 py-12 prose prose-slate">
      <h1>Mentions legales</h1>

      <h2>Editeur</h2>
      <p>[A COMPLETER - nom, forme juridique, adresse, e-mail]</p>

      <h2>Hebergeur</h2>
      <p>[A COMPLETER]</p>

      <h2>Propriete intellectuelle</h2>
      <p>
        Le contenu publie par chaque organisation reste sa propriete, dans les limites
        applicables.
      </p>

      <h2>Signalement de contenu illicite</h2>
      <p>[A COMPLETER - contact dedie]</p>

      <p className="text-sm text-slate-500">Derniere mise a jour : [A COMPLETER]</p>
    </main>
  );
}
