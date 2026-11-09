"use client";

import { useState } from "react";
import { FormField } from "@/components/ui/FormField";
import { Button } from "@/components/ui/Button";

interface FormValues {
  name: string;
  email: string;
  organization: string;
  message: string;
  website: string; // honeypot, jamais rempli par un humain
}

const initialValues: FormValues = { name: "", email: "", organization: "", message: "", website: "" };

// pas encore relie a un vrai backend, exigence explicite du document,
// simule un envoi pour montrer les etats loading/success reels
export function ContactForm() {
  const [values, setValues] = useState<FormValues>(initialValues);
  const [errors, setErrors] = useState<Partial<Record<keyof FormValues, string>>>({});
  const [status, setStatus] = useState<"idle" | "loading" | "success">("idle");

  function validate(): boolean {
    const nextErrors: typeof errors = {};

    if (!values.name.trim()) nextErrors.name = "Merci d indiquer votre nom.";
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(values.email)) {
      nextErrors.email = "Cette adresse e-mail ne semble pas valide.";
    }
    if (!values.message.trim()) nextErrors.message = "Merci de decrire votre besoin.";

    setErrors(nextErrors);
    return Object.keys(nextErrors).length === 0;
  }

  async function handleSubmit(event: React.FormEvent) {
    event.preventDefault();

    // honeypot : simule un succes sans rien envoyer
    if (values.website) {
      setStatus("success");
      return;
    }

    if (!validate()) return;

    setStatus("loading");
    await new Promise((resolve) => setTimeout(resolve, 600));
    setStatus("success");
  }

  if (status === "success") {
    return (
      <div className="rounded-lg border border-border bg-white p-6 text-center">
        <p className="text-sm font-medium text-ink">Votre message est pret a etre envoye.</p>
        <p className="mt-1 text-sm text-text-muted">
          Ce formulaire de demonstration confirme la validation de votre demande. Pour nous
          contacter directement, ecrivez a{" "}
          <a href="mailto:contact@bindora.app" className="font-medium text-indigo underline">
            contact@bindora.app
          </a>
          .
        </p>
      </div>
    );
  }

  return (
    <form onSubmit={handleSubmit} noValidate className="relative space-y-4">
      <div className="absolute left-[-9999px]" aria-hidden="true">
        <label htmlFor="website">Ne pas remplir ce champ</label>
        <input
          id="website"
          type="text"
          tabIndex={-1}
          autoComplete="off"
          value={values.website}
          onChange={(event) => setValues((v) => ({ ...v, website: event.target.value }))}
        />
      </div>

      <FormField id="name" label="Nom" error={errors.name}>
        <input
          id="name"
          value={values.name}
          onChange={(event) => setValues((v) => ({ ...v, name: event.target.value }))}
          aria-invalid={!!errors.name}
          aria-describedby={errors.name ? "name-error" : undefined}
          className="w-full rounded-md border border-border px-3 py-2 text-sm focus:border-indigo focus:outline-none"
        />
      </FormField>

      <FormField id="email" label="Adresse e-mail" error={errors.email}>
        <input
          id="email"
          type="email"
          value={values.email}
          onChange={(event) => setValues((v) => ({ ...v, email: event.target.value }))}
          aria-invalid={!!errors.email}
          aria-describedby={errors.email ? "email-error" : undefined}
          className="w-full rounded-md border border-border px-3 py-2 text-sm focus:border-indigo focus:outline-none"
        />
      </FormField>

      <FormField id="organization" label="Organisation (facultatif)">
        <input
          id="organization"
          value={values.organization}
          onChange={(event) => setValues((v) => ({ ...v, organization: event.target.value }))}
          className="w-full rounded-md border border-border px-3 py-2 text-sm focus:border-indigo focus:outline-none"
        />
      </FormField>

      <FormField id="message" label="Votre message" error={errors.message}>
        <textarea
          id="message"
          rows={4}
          value={values.message}
          onChange={(event) => setValues((v) => ({ ...v, message: event.target.value }))}
          aria-invalid={!!errors.message}
          aria-describedby={errors.message ? "message-error" : undefined}
          className="w-full rounded-md border border-border px-3 py-2 text-sm focus:border-indigo focus:outline-none"
        />
      </FormField>

      <p className="text-xs text-text-muted">
        Vos donnees ne sont utilisees que pour repondre a votre message. Voir notre{" "}
        <a href="/privacy" className="underline">
          politique de confidentialite
        </a>
        .
      </p>

      <Button type="submit" disabled={status === "loading"}>
        {status === "loading" ? "Envoi..." : "Envoyer le message"}
      </Button>
    </form>
  );
}
