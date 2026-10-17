"use client";

import { useState } from "react";

const API_URL = process.env.NEXT_PUBLIC_API_URL ?? "http://localhost:8000/api/v1";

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
      const response = await fetch(`${API_URL}/public/privacy-requests`, {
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
        <h1 className="text-xl font-semibold text-slate-900">Demande envoyee</h1>
        <p className="mt-3 text-slate-600">
          Votre demande a bien ete recue et sera traitee selon le cadre applicable.
        </p>
      </main>
    );
  }

  return (
    <main className="mx-auto max-w-xl px-4 py-12">
      <h1 className="mb-2 text-xl font-semibold text-slate-900">
        Demande liee a vos donnees personnelles
      </h1>
      <p className="mb-6 text-sm text-slate-600">
        Certaines demandes peuvent necessiter une verification d identite proportionnee.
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
          <label htmlFor="email" className="mb-1 block text-sm font-medium text-slate-700">
            Votre adresse e-mail
          </label>
          <input
            id="email"
            type="email"
            required
            value={email}
            onChange={(event) => setEmail(event.target.value)}
            className="w-full rounded-md border border-slate-300 px-3 py-2 text-sm focus:border-indigo-600 focus:outline-none focus:ring-2 focus:ring-indigo-100"
          />
        </div>

        <div>
          <label htmlFor="type" className="mb-1 block text-sm font-medium text-slate-700">
            Type de demande
          </label>
          <select
            id="type"
            value={type}
            onChange={(event) => setType(event.target.value)}
            className="w-full rounded-md border border-slate-300 px-3 py-2 text-sm"
          >
            {Object.entries(TYPE_LABELS).map(([value, label]) => (
              <option key={value} value={value}>
                {label}
              </option>
            ))}
          </select>
        </div>

        <div>
          <label htmlFor="message" className="mb-1 block text-sm font-medium text-slate-700">
            Precisions (facultatif)
          </label>
          <textarea
            id="message"
            value={message}
            onChange={(event) => setMessage(event.target.value)}
            rows={4}
            className="w-full rounded-md border border-slate-300 px-3 py-2 text-sm"
          />
        </div>

        {status === "error" && (
          <p role="alert" className="rounded-md bg-red-50 px-3 py-2 text-sm text-red-700">
            Une erreur est survenue, merci de reessayer.
          </p>
        )}

        <button
          type="submit"
          disabled={status === "loading"}
          className="rounded-md bg-indigo-800 px-4 py-2 text-sm font-medium text-white hover:bg-indigo-900 disabled:opacity-60"
        >
          {status === "loading" ? "Envoi..." : "Envoyer ma demande"}
        </button>
      </form>
    </main>
  );
}
