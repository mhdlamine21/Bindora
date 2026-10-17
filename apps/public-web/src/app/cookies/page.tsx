import type { Metadata } from "next";

export const metadata: Metadata = {
  title: "Politique cookies",
};

export default function CookiesPage() {
  return (
    <main className="mx-auto max-w-2xl px-4 py-12 prose prose-slate">
      <h1>Politique cookies</h1>

      <h2>Categories de cookies utilisees</h2>
      <ul>
        <li>Strictement necessaires : fonctionnement du site, toujours actifs.</li>
        <li>Preferences : memorisation de vos choix d affichage.</li>
        <li>Mesure d audience : statistiques de frequentation anonymisees.</li>
        <li>Marketing : desactive au stade actuel du service.</li>
      </ul>

      <p>
        Vous pouvez modifier vos choix a tout moment depuis la{" "}
        <a href="/cookie-preferences">page de preferences</a>.
      </p>
    </main>
  );
}
