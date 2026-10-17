import Link from "next/link";

export default function NotFound() {
  return (
    <main className="mx-auto flex min-h-[60vh] max-w-xl flex-col items-center justify-center px-4 text-center">
      <h1 className="text-3xl font-semibold text-slate-900">Page introuvable</h1>
      <p className="mt-3 text-slate-600">
        Le contenu que vous cherchez n existe pas, ou n est plus disponible.
      </p>
      <Link href="/" className="mt-6 font-medium text-indigo-800 hover:underline">
        Retour a l accueil
      </Link>
    </main>
  );
}
