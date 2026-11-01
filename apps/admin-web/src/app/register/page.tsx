"use client";

import { useEffect, useState } from "react";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import Link from "next/link";
import { LoaderCircle } from "lucide-react";
import { authApi, ApiError } from "@/lib/api-client";
import { registerSchema, type RegisterFormValues } from "@/lib/auth-schemas";
import { ThemeToggle } from "@/components/ui/ThemeToggle";

export default function RegisterPage() {
  const [serverError, setServerError] = useState<string | null>(null);
  const [successMessage, setSuccessMessage] = useState<string | null>(null);

  useEffect(() => {
    document.documentElement.dataset.hydrated = "true";
  }, []);

  const {
    register,
    handleSubmit,
    formState: { errors, isSubmitting },
  } = useForm<RegisterFormValues>({
    resolver: zodResolver(registerSchema),
  });

  async function onSubmit(values: RegisterFormValues) {
    setServerError(null);
    setSuccessMessage(null);

    try {
      const response = await authApi.register(values);
      // le compte est cree mais non verifie, on ne redirige pas
      // directement vers le dashboard, exigence du workflow d auth
      setSuccessMessage(response.message);
    } catch (error) {
      console.error("Erreur enregistrement:", error);
      if (error instanceof ApiError) {
        setServerError(error.message);
      } else {
        setServerError("Une erreur est survenue, merci de reessayer.");
      }
    }
  }

  if (successMessage) {
    return (
      <main className="relative flex min-h-screen items-center justify-center bg-slate-50 dark:bg-slate-950 px-4">
        <div className="absolute top-4 right-4">
          <ThemeToggle />
        </div>
        <div className="w-full max-w-sm rounded-lg border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-8 text-center shadow-sm">
          <h1 className="mb-2 text-lg font-semibold text-slate-900 dark:text-white">Verifiez votre boite e-mail</h1>
          <p className="text-sm text-slate-600 dark:text-slate-400">{successMessage}</p>
        </div>
      </main>
    );
  }

  return (
    <main className="relative flex min-h-screen items-center justify-center bg-slate-50 dark:bg-slate-950 px-4">
      <div className="absolute top-4 right-4">
        <ThemeToggle />
      </div>
      <div className="w-full max-w-sm rounded-lg border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-8 shadow-sm">
        <h1 className="mb-6 text-xl font-semibold text-slate-900 dark:text-white">Creer un compte Bindora</h1>

        <form onSubmit={handleSubmit(onSubmit)} noValidate className="relative space-y-4">
          {/* honeypot anti-spam : invisible et ignore des lecteurs d ecran, */}
          {/* un robot qui remplit tous les champs le remplira aussi */}
          <div className="absolute left-[-9999px]" aria-hidden="true">
            <label htmlFor="website">Ne pas remplir ce champ</label>
            <input id="website" type="text" tabIndex={-1} autoComplete="off" {...register("website")} />
          </div>

          <div>
            <label htmlFor="name" className="mb-1 block text-sm font-medium text-slate-700 dark:text-slate-300">
              Nom complet
            </label>
            <input
              id="name"
              type="text"
              autoComplete="name"
              className="w-full rounded-md border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-800 px-3 py-2 text-sm text-slate-900 dark:text-white placeholder:text-slate-400 focus:border-indigo-600 focus:outline-none focus:ring-2 focus:ring-indigo-100 dark:focus:ring-indigo-950"
              aria-invalid={!!errors.name}
              {...register("name")}
            />
            {errors.name && <p className="mt-1 text-sm text-red-700 dark:text-red-400">{errors.name.message}</p>}
          </div>

          <div>
            <label htmlFor="email" className="mb-1 block text-sm font-medium text-slate-700 dark:text-slate-300">
              Adresse e-mail
            </label>
            <input
              id="email"
              type="email"
              autoComplete="email"
              className="w-full rounded-md border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-800 px-3 py-2 text-sm text-slate-900 dark:text-white placeholder:text-slate-400 focus:border-indigo-600 focus:outline-none focus:ring-2 focus:ring-indigo-100 dark:focus:ring-indigo-950"
              aria-invalid={!!errors.email}
              {...register("email")}
            />
            {errors.email && <p className="mt-1 text-sm text-red-700 dark:text-red-400">{errors.email.message}</p>}
          </div>

          <div>
            <label htmlFor="password" className="mb-1 block text-sm font-medium text-slate-700 dark:text-slate-300">
              Mot de passe
            </label>
            <input
              id="password"
              type="password"
              autoComplete="new-password"
              className="w-full rounded-md border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-800 px-3 py-2 text-sm text-slate-900 dark:text-white placeholder:text-slate-400 focus:border-indigo-600 focus:outline-none focus:ring-2 focus:ring-indigo-100 dark:focus:ring-indigo-950"
              aria-invalid={!!errors.password}
              {...register("password")}
            />
            {errors.password && <p className="mt-1 text-sm text-red-700 dark:text-red-400">{errors.password.message}</p>}
          </div>

          <div>
            <label htmlFor="password_confirmation" className="mb-1 block text-sm font-medium text-slate-700 dark:text-slate-300">
              Confirmer le mot de passe
            </label>
            <input
              id="password_confirmation"
              type="password"
              autoComplete="new-password"
              className="w-full rounded-md border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-800 px-3 py-2 text-sm text-slate-900 dark:text-white placeholder:text-slate-400 focus:border-indigo-600 focus:outline-none focus:ring-2 focus:ring-indigo-100 dark:focus:ring-indigo-950"
              aria-invalid={!!errors.password_confirmation}
              {...register("password_confirmation")}
            />
            {errors.password_confirmation && (
              <p className="mt-1 text-sm text-red-700 dark:text-red-400">{errors.password_confirmation.message}</p>
            )}
          </div>

          {serverError && (
            <p role="alert" className="rounded-md bg-red-50 dark:bg-red-950/50 px-3 py-2 text-sm text-red-700 dark:text-red-400 border border-red-200 dark:border-red-900">
              {serverError}
            </p>
          )}

          <button
            type="submit"
            disabled={isSubmitting}
            className="flex w-full items-center justify-center gap-2 rounded-md bg-indigo-800 px-4 py-2 text-sm font-medium text-white transition hover:bg-indigo-900 disabled:cursor-not-allowed disabled:opacity-60"
          >
            {isSubmitting && <LoaderCircle className="h-4 w-4 animate-spin" aria-hidden="true" />}
            {isSubmitting ? "Creation du compte..." : "Creer mon compte"}
          </button>
        </form>

        <p className="mt-6 text-center text-sm text-slate-600 dark:text-slate-400">
          Deja un compte ?{" "}
          <Link href="/login" className="font-medium text-indigo-800 dark:text-indigo-400 hover:underline">
            Se connecter
          </Link>
        </p>
      </div>
    </main>
  );
}
