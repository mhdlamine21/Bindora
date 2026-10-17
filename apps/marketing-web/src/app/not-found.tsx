import Link from "next/link";
import { Button } from "@/components/ui/Button";

export default function NotFound() {
  return (
    <section className="mx-auto flex min-h-[60vh] max-w-xl flex-col items-center justify-center px-4 text-center sm:px-6">
      <h1 className="text-3xl font-medium text-ink">Cette page n existe pas</h1>
      <p className="mt-3 text-sm text-text-muted">
        Le lien est peut-etre incorrect, ou la page a ete deplacee.
      </p>
      <div className="mt-6 flex gap-3">
        <Button href="/">Retour a l accueil</Button>
        <Link href="/contact" className="px-4 py-2.5 text-sm text-text-muted hover:text-ink">
          Nous contacter
        </Link>
      </div>
    </section>
  );
}
