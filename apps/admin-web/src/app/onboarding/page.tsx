"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { AuthProvider, useAuth } from "@/lib/auth-context";
import { organizationsApi, ApiError } from "@/lib/api-client";
import { FormField } from "@/components/ui/FormField";
import { Button } from "@/components/ui/Button";
import { Skeleton } from "@/components/ui/Skeleton";
import { ThemeToggle } from "@/components/ui/ThemeToggle";

// genere un slug a partir du nom, edite ensuite librement par l utilisateur
function slugify(value: string): string {
  return value
    .toLowerCase()
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "")
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-+|-+$/g, "");
}

function OnboardingForm() {
  const router = useRouter();
  const [name, setName] = useState("");
  const [slug, setSlug] = useState("");
  const [slugEditedManually, setSlugEditedManually] = useState(false);
  const [errors, setErrors] = useState<Record<string, string>>({});
  const [isSubmitting, setIsSubmitting] = useState(false);

  useEffect(() => {
    document.documentElement.dataset.hydrated = "true";
  }, []);

  function handleNameChange(value: string) {
    setName(value);
    if (!slugEditedManually) setSlug(slugify(value));
  }

  async function handleSubmit(event: React.FormEvent) {
    event.preventDefault();
    setErrors({});
    setIsSubmitting(true);

    try {
      await organizationsApi.create({ name, slug, timezone: "Africa/Dakar" });
      router.push("/");
    } catch (error) {
      if (error instanceof ApiError && error.errors) {
        setErrors(Object.fromEntries(Object.entries(error.errors).map(([k, v]) => [k, v[0]])));
      } else if (error instanceof ApiError) {
        setErrors({ general: error.message });
      }
    } finally {
      setIsSubmitting(false);
    }
  }

  return (
    <div className="relative flex min-h-screen items-center justify-center bg-surface-warm px-4">
      <div className="absolute top-4 right-4">
        <ThemeToggle />
      </div>
      <div className="w-full max-w-sm rounded-lg border border-border dark:border-slate-800 bg-white dark:bg-slate-900 p-8 shadow-(--shadow-subtle)">
        <h1 className="mb-1 text-xl font-medium text-ink">Creer votre organisation</h1>
        <p className="mb-6 text-sm text-text-muted">
          Vous en deviendrez automatiquement administrateur.
        </p>

        <form onSubmit={handleSubmit} noValidate className="space-y-4">
          <FormField id="name" label="Nom de l organisation" error={errors.name}>
            <input
              id="name"
              value={name}
              onChange={(event) => handleNameChange(event.target.value)}
              aria-invalid={!!errors.name}
              className="w-full rounded-md border border-border bg-white dark:bg-slate-800 text-slate-900 dark:text-white px-3 py-2 text-sm focus:border-indigo focus:outline-none"
            />
          </FormField>

          <FormField id="slug" label="Adresse (slug)" error={errors.slug}>
            <input
              id="slug"
              value={slug}
              onChange={(event) => {
                setSlug(slugify(event.target.value));
                setSlugEditedManually(true);
              }}
              aria-invalid={!!errors.slug}
              aria-describedby="slug-hint"
              className="w-full rounded-md border border-border bg-white dark:bg-slate-800 text-slate-900 dark:text-white px-3 py-2 text-sm focus:border-indigo focus:outline-none"
            />
            <p id="slug-hint" className="mt-1 text-xs text-text-muted">
              {slug ? `${slug}.bindora.app` : "utilisee pour l adresse de votre site public"}
            </p>
          </FormField>

          {errors.general && (
            <p role="alert" className="rounded-md bg-red-50 px-3 py-2 text-sm text-[#9F1D1D]">
              {errors.general}
            </p>
          )}

          <Button type="submit" disabled={isSubmitting || !name || !slug} className="w-full">
            {isSubmitting ? "Creation..." : "Creer mon organisation"}
          </Button>
        </form>
      </div>
    </div>
  );
}

function Gate() {
  const { status } = useAuth();
  const router = useRouter();

  useEffect(() => {
    if (status === "unauthenticated") router.replace("/login");
  }, [status, router]);

  if (status === "loading") {
    return (
      <div className="flex min-h-screen items-center justify-center bg-surface-warm px-4">
        <Skeleton className="h-64 w-full max-w-sm" />
      </div>
    );
  }

  if (status === "unauthenticated") return null;

  return <OnboardingForm />;
}

export default function OnboardingPage() {
  return (
    <AuthProvider>
      <Gate />
    </AuthProvider>
  );
}
