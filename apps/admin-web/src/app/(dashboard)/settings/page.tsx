"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { accountApi, organizationsApi, membershipsApi, ApiError } from "@/lib/api-client";
import { useAuth } from "@/lib/auth-context";
import { FormField } from "@/components/ui/FormField";
import { Button } from "@/components/ui/Button";

export default function SettingsPage() {
  const { user, refresh } = useAuth();
  const router = useRouter();
  const [isAdmin, setIsAdmin] = useState(false);

  useEffect(() => {
    membershipsApi.list().then((result) => {
      const mine = result.data.find((m) => m.user?.id === user?.id);
      setIsAdmin(mine?.role === "organization_admin");
    });
  }, [user?.id]);

  return (
    <div className="max-w-2xl space-y-6">
      <div className="border-b border-slate-200/80 dark:border-slate-800 pb-5">
        <h1 className="text-2xl font-bold tracking-tight text-slate-900 dark:text-white">
          Parametres
        </h1>
        <p className="mt-1 text-xs text-slate-500 dark:text-slate-400">
          Zone de danger et gestion critique de l organisation et de votre compte.
        </p>
      </div>

      <div className="space-y-6">
        {isAdmin && <DeleteOrganizationCard />}
        <DeleteAccountCard onDeleted={() => router.push("/login")} onRefresh={refresh} />
      </div>
    </div>
  );
}

function DeleteOrganizationCard() {
  const [confirming, setConfirming] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [success, setSuccess] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);

  async function handleDelete() {
    setLoading(true);
    setError(null);

    try {
      const result = await organizationsApi.destroy();
      setSuccess(result.message);
      setConfirming(false);
    } catch (err) {
      setError(err instanceof ApiError ? err.message : "Une erreur est survenue.");
    } finally {
      setLoading(false);
    }
  }

  return (
    <section className="rounded-xl border border-rose-200 dark:border-rose-950/60 bg-white dark:bg-slate-900 p-5 shadow-2xs">
      <h2 className="text-sm font-semibold text-rose-700 dark:text-rose-400">Supprimer l organisation</h2>
      <p className="mt-1.5 text-sm text-slate-500 dark:text-slate-400">
        L organisation entre dans une periode de grace de 30 jours avant toute suppression
        definitive. Les membres perdent l acces immediatement.
      </p>

      {success && <p className="mt-3 text-sm text-emerald-600 dark:text-emerald-400">{success}</p>}
      {error && (
        <p role="alert" className="mt-3 text-sm text-rose-600 dark:text-rose-400">
          {error}
        </p>
      )}

      {!success && (
        <div className="mt-4">
          {!confirming ? (
            <Button variant="secondary" onClick={() => setConfirming(true)}>
              Supprimer l organisation
            </Button>
          ) : (
            <div className="flex items-center gap-3">
              <p className="text-sm text-slate-700 dark:text-slate-300">Confirmer la suppression ?</p>
              <Button onClick={handleDelete} disabled={loading} className="bg-rose-700 hover:bg-rose-800 text-white">
                {loading ? "Suppression..." : "Oui, supprimer"}
              </Button>
              <Button variant="ghost" onClick={() => setConfirming(false)}>
                Annuler
              </Button>
            </div>
          )}
        </div>
      )}
    </section>
  );
}

function DeleteAccountCard({
  onDeleted,
  onRefresh,
}: {
  onDeleted: () => void;
  onRefresh: () => Promise<void>;
}) {
  const [password, setPassword] = useState("");
  const [error, setError] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);

  async function handleDelete(event: React.FormEvent) {
    event.preventDefault();
    setLoading(true);
    setError(null);

    try {
      await accountApi.delete(password);
      await onRefresh();
      onDeleted();
    } catch (err) {
      // reprend le message backend tel quel (ex : "vous etes le dernier
      // administrateur d au moins une organisation"), jamais generique
      setError(err instanceof ApiError ? err.message : "Une erreur est survenue.");
    } finally {
      setLoading(false);
    }
  }

  return (
    <section className="rounded-lg border border-red-200 dark:border-red-950/60 bg-white dark:bg-slate-900 p-5 shadow-sm">
      <h2 className="text-sm font-medium text-red-700 dark:text-red-400">Supprimer mon compte</h2>
      <p className="mt-1.5 text-sm text-text-muted dark:text-slate-400">
        Votre compte sera anonymise, pas supprime physiquement : l historique editorial
        que vous avez laisse reste preserve.
      </p>

      <form onSubmit={handleDelete} className="mt-4 flex flex-wrap items-end gap-3">
        <div className="min-w-[200px]">
          <FormField id="confirm-password" label="Confirmez avec votre mot de passe" error={error ?? undefined}>
            <input
              id="confirm-password"
              type="password"
              value={password}
              onChange={(event) => setPassword(event.target.value)}
              className="w-full rounded-md border border-border dark:border-slate-700 bg-white dark:bg-slate-800 text-slate-900 dark:text-white px-3 py-2 text-sm focus:border-indigo focus:outline-none"
            />
          </FormField>
        </div>

        <Button
          type="submit"
          disabled={loading || !password}
          className="bg-red-700 hover:bg-red-800 dark:bg-red-600 dark:hover:bg-red-700 text-white"
        >
          {loading ? "Suppression..." : "Supprimer mon compte"}
        </Button>
      </form>
    </section>
  );
}
