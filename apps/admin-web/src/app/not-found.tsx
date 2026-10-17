import Link from "next/link";

export default function NotFound() {
  return (
    <main className="flex min-h-screen flex-col items-center justify-center bg-slate-50 px-4 text-center">
      <h1 className="text-3xl font-semibold text-slate-900">Page introuvable</h1>
      <p className="mt-3 text-slate-600">
        Cette page n existe pas ou a ete deplacee.
      </p>
      <Link href="/login" className="mt-6 font-medium text-indigo-800 hover:underline">
        Retour a la connexion
      </Link>
    </main>
  );
}
