"use client";

import { useState } from "react";

function getApiUrl(): string {
  if (process.env.NEXT_PUBLIC_API_URL) {
    return process.env.NEXT_PUBLIC_API_URL;
  }
  if (typeof window !== "undefined" && window.location.hostname.endsWith(".bindora.test")) {
    return "http://api.bindora.test:8000/api/v1";
  }
  return "http://localhost:8000/api/v1";
}

const TYPE_LABELS: Record<string, string> = {
  access: "Acces a mes donnees",
  rectification: "Correction de mes donnees",
  deletion: "Suppression de mes donnees",
  objection: "Opposition au traitement",
};

export default function PrivacyRequestPage() {
  const [email, setEmail] = useState("");
  const [type, setType] = useState("access");
  const [message, setMessage] = useState("");
  const [website, setWebsite] = useState("");
  const [status, setStatus] = useState<"idle" | "loading" | "success" | "error">("idle");

  async function handleSubmit(event: React.FormEvent) {
    event.preventDefault();
    setStatus("loading");

    try {
      const response = await fetch(`${getApiUrl()}/public/privacy-requests`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          requester_email: email,
          type,
          message: message || undefined,
          website: website || undefined,
        }),
      });

      if (!response.ok) {
        setStatus("error");
        return;
      }

      setStatus("success");
    } catch {
      setStatus("error");
    }
  }

  if (status === "success") {
    return (
      <main className="mx-auto max-w-xl px-4 py-16 text-center">
        <div className="rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-8 shadow-xs">
          <h1 className="text-xl font-semibold text-slate-900 dark:text-white">Demande envoyee</h1>
          <p className="mt-3 text-slate-600 dark:text-slate-400">
            Votre demande a bien été reçue et sera traitée selon le cadre applicable.
          </p>
        </div>
      </main>
    );
  }

  return (
    <main className="mx-auto max-w-xl px-4 py-12">
      <h1 className="mb-2 text-2xl font-bold tracking-tight text-slate-900 dark:text-white">
        Demande liée à vos données personnelles
      </h1>
      <p className="mb-6 text-sm text-slate-600 dark:text-slate-400">
        Certaines demandes peuvent nécessiter une vérification d identité proportionnée.
      </p>

      <form onSubmit={handleSubmit} noValidate className="relative space-y-4">
        {/* honeypot anti-spam : invisible et ignore des lecteurs d ecran */}
        <div className="absolute left-[-9999px]" aria-hidden="true">
          <label htmlFor="website">Ne pas remplir ce champ</label>
          <input
            id="website"
            type="text"
            tabIndex={-1}
            autoComplete="off"
            value={website}
            onChange={(event) => setWebsite(event.target.value)}
          />
        </div>

        <div>
          <label htmlFor="email" className="mb-1 block text-sm font-medium text-slate-700 dark:text-slate-300">
            Votre adresse e-mail
          </label>
          <input
            id="email"
            type="email"
            required
            value={email}
            onChange={(event) => setEmail(event.target.value)}
            className="w-full rounded-md border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-800 text-slate-900 dark:text-white px-3 py-2 text-sm focus:border-indigo-600 focus:outline-none focus:ring-2 focus:ring-indigo-100 dark:focus:ring-indigo-950"
          />
        </div>

        <div>
          <label htmlFor="type" className="mb-1 block text-sm font-medium text-slate-700 dark:text-slate-300">
            Type de demande
          </label>
          <select
            id="type"
            value={type}
            onChange={(event) => setType(event.target.value)}
            className="w-full rounded-md border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-800 text-slate-900 dark:text-white px-3 py-2 text-sm focus:border-indigo-600 focus:outline-none"
          >
            {Object.entries(TYPE_LABELS).map(([value, label]) => (
              <option key={value} value={value}>
                {label}
              </option>
            ))}
          </select>
        </div>

        <div>
          <label htmlFor="message" className="mb-1 block text-sm font-medium text-slate-700 dark:text-slate-300">
            Précisions (facultatif)
          </label>
          <textarea
            id="message"
            value={message}
            onChange={(event) => setMessage(event.target.value)}
            rows={4}
            className="w-full rounded-md border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-800 text-slate-900 dark:text-white px-3 py-2 text-sm focus:border-indigo-600 focus:outline-none"
          />
        </div>

        {status === "error" && (
          <p role="alert" className="rounded-md bg-red-50 dark:bg-red-950/60 border border-red-200 dark:border-red-900 px-3 py-2 text-sm text-red-700 dark:text-red-400">
            Une erreur est survenue, merci de réessayer.
          </p>
        )}

        <button
          type="submit"
          disabled={status === "loading"}
          className="rounded-xl bg-indigo-800 dark:bg-indigo-600 px-5 py-2.5 text-sm font-medium text-white hover:bg-indigo-900 dark:hover:bg-indigo-700 disabled:opacity-60 transition-colors cursor-pointer shadow-xs"
        >
          {status === "loading" ? "Envoi en cours..." : "Envoyer ma demande"}
        </button>
      </form>
    </main>
  );
}
