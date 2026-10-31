"use client";

import { Suspense, useState } from "react";
import { useRouter, useSearchParams } from "next/navigation";
import { invitationsApi, ApiError } from "@/lib/api-client";
import { FormField } from "@/components/ui/FormField";
import { Button } from "@/components/ui/Button";
import { ThemeToggle } from "@/components/ui/ThemeToggle";

function AcceptInvitationForm() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const token = searchParams.get("token") ?? "";

  const [password, setPassword] = useState("");
  const [passwordConfirmation, setPasswordConfirmation] = useState("");
  const [error, setError] = useState<string | null>(null);
  const [isSubmitting, setIsSubmitting] = useState(false);

  async function handleSubmit(event: React.FormEvent) {
    event.preventDefault();
    setError(null);
    setIsSubmitting(true);

    try {
      await invitationsApi.accept({
        token,
        password,
        password_confirmation: passwordConfirmation,
      });
      router.push("/login?invitation=acceptee");
    } catch (err) {
      setError(err instanceof ApiError ? err.message : "Une erreur est survenue.");
    } finally {
      setIsSubmitting(false);
    }
  }

  if (!token) {
    return (
      <p className="text-sm text-[#9F1D1D]">
        Ce lien d invitation est incomplet. Verifiez l adresse utilisee.
      </p>
    );
  }

  return (
    <form onSubmit={handleSubmit} noValidate className="space-y-4">
      <FormField id="password" label="Choisissez un mot de passe">
        <input
          id="password"
          type="password"
          value={password}
          onChange={(event) => setPassword(event.target.value)}
          className="w-full rounded-md border border-border bg-white dark:bg-slate-800 text-slate-900 dark:text-white px-3 py-2 text-sm focus:border-indigo focus:outline-none"
        />
      </FormField>

      <FormField id="password_confirmation" label="Confirmez le mot de passe">
        <input
          id="password_confirmation"
          type="password"
          value={passwordConfirmation}
          onChange={(event) => setPasswordConfirmation(event.target.value)}
          className="w-full rounded-md border border-border bg-white dark:bg-slate-800 text-slate-900 dark:text-white px-3 py-2 text-sm focus:border-indigo focus:outline-none"
        />
      </FormField>

      {error && (
        <p role="alert" className="rounded-md bg-red-50 px-3 py-2 text-sm text-[#9F1D1D]">
          {error}
        </p>
      )}

      <Button type="submit" disabled={isSubmitting} className="w-full">
        {isSubmitting ? "Validation..." : "Rejoindre l organisation"}
      </Button>
    </form>
  );
}

export default function AcceptInvitationPage() {
  return (
    <main className="relative flex min-h-screen items-center justify-center bg-surface-warm px-4">
      <div className="absolute top-4 right-4">
        <ThemeToggle />
      </div>
      <div className="w-full max-w-sm rounded-lg border border-border dark:border-slate-800 bg-white dark:bg-slate-900 p-8 shadow-sm">
        <h1 className="mb-6 text-xl font-medium text-ink">Accepter l invitation</h1>
        <Suspense fallback={null}>
          <AcceptInvitationForm />
        </Suspense>
      </div>
    </main>
  );
}
