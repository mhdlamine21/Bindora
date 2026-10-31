"use client";

import { useEffect, useState } from "react";
import { Clock, UserPlus } from "lucide-react";
import { membershipsApi, type Membership, ApiError } from "@/lib/api-client";
import { useAuth } from "@/lib/auth-context";
import { RoleBadge, roleOptions } from "@/components/ui/RoleBadge";
import { Tooltip } from "@/components/ui/Tooltip";
import { Button } from "@/components/ui/Button";
import { FormField } from "@/components/ui/FormField";
import { Skeleton } from "@/components/ui/Skeleton";
import { ErrorState } from "@/components/ui/States";

type PageState =
  | { kind: "loading" }
  | { kind: "error" }
  | { kind: "ready"; members: Membership[] };

export default function MembersPage() {
  const { user } = useAuth();
  const [state, setState] = useState<PageState>({ kind: "loading" });
  const [inviteOpen, setInviteOpen] = useState(false);

  function load() {
    membershipsApi
      .list()
      .then((result) => setState({ kind: "ready", members: result.data }))
      .catch(() => setState({ kind: "error" }));
  }

  useEffect(() => {
    load();
  }, []);

  if (state.kind === "loading") return <Skeleton className="h-64" />;
  if (state.kind === "error") {
    return <ErrorState message="Impossible de charger les membres. Reessayez dans un instant." />;
  }

  const acceptedAdminCount = state.members.filter(
    (m) => m.role === "organization_admin" && !m.is_pending
  ).length;

  const myMembership = state.members.find((m) => m.user?.id === user?.id);
  const isAdmin = myMembership?.role === "organization_admin";

  async function handleRoleChange(membership: Membership, role: string) {
    try {
      await membershipsApi.updateRole(membership.id, role);
      load();
    } catch {
      // l echec (dernier admin protege, ou droit insuffisant) est deja
      // empeche en amont par la desactivation du controle ci dessous,
      // ce catch couvre uniquement un refus serveur inattendu
    }
  }

  async function handleRemove(membership: Membership) {
    await membershipsApi.remove(membership.id);
    load();
  }

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 border-b border-slate-200/80 dark:border-slate-800 pb-5">
        <div>
          <h1 className="text-2xl font-bold tracking-tight text-slate-900 dark:text-white">
            Membres
          </h1>
          <p className="mt-1 text-xs text-slate-500 dark:text-slate-400">
            Gestion des acces, invitations et permissions par role au sein de l organisation.
          </p>
        </div>
        {isAdmin && (
          <Button onClick={() => setInviteOpen((open) => !open)}>
            <UserPlus size={16} aria-hidden="true" />
            Inviter un membre
          </Button>
        )}
      </div>

      {inviteOpen && (
        <InviteForm
          onInvited={() => {
            setInviteOpen(false);
            load();
          }}
        />
      )}

      <div className="overflow-x-auto rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 shadow-2xs">
        <table className="w-full border-collapse text-sm">
          <thead>
            <tr className="border-b border-slate-200 dark:border-slate-800 bg-slate-50/70 dark:bg-slate-950/60 text-left text-slate-500 dark:text-slate-400">
              <th scope="col" className="px-4 py-3 font-medium">Membre</th>
              <th scope="col" className="px-4 py-3 font-medium">Role</th>
              <th scope="col" className="px-4 py-3 font-medium">Statut</th>
              {isAdmin && <th scope="col" className="px-4 py-3 font-medium">Action</th>}
            </tr>
          </thead>
          <tbody>
            {state.members.map((membership) => {
              const isLastAdmin =
                membership.role === "organization_admin" &&
                !membership.is_pending &&
                acceptedAdminCount <= 1;

              return (
                <tr key={membership.id} className="border-b border-border dark:border-slate-800 last:border-0 hover:bg-slate-50/50 dark:hover:bg-slate-800/30 transition-colors">
                  <td className="px-4 py-3">
                    <p className="text-text-slate dark:text-slate-100 font-medium">{membership.user?.name}</p>
                    <p className="text-xs text-text-muted dark:text-slate-400">{membership.user?.email}</p>
                  </td>
                  <td className="px-4 py-3">
                    {isAdmin && !isLastAdmin ? (
                      <select
                        value={membership.role}
                        onChange={(event) => handleRoleChange(membership, event.target.value)}
                        aria-label={`Role de ${membership.user?.name}`}
                        className="rounded-md border border-border dark:border-slate-700 bg-white dark:bg-slate-800 text-slate-900 dark:text-slate-200 px-2 py-1 text-xs"
                      >
                        {roleOptions.map((option) => (
                          <option key={option.value} value={option.value}>
                            {option.label}
                          </option>
                        ))}
                      </select>
                    ) : (
                      <RoleBadge role={membership.role} />
                    )}
                  </td>
                  <td className="px-4 py-3">
                    {membership.is_pending ? (
                      <span className="flex items-center gap-1.5 text-xs text-text-muted dark:text-slate-400">
                        <Clock size={13} aria-hidden="true" />
                        Invitation en attente
                      </span>
                    ) : (
                      <span className="text-xs text-published">Actif</span>
                    )}
                  </td>
                  {isAdmin && (
                    <td className="px-4 py-3">
                      {isLastAdmin ? (
                        <Tooltip content="Impossible de retirer le dernier administrateur. Promouvez d abord quelqu un d autre.">
                          <button
                            type="button"
                            disabled
                            className="cursor-not-allowed text-xs text-text-muted"
                          >
                            Retirer
                          </button>
                        </Tooltip>
                      ) : (
                        <button
                          type="button"
                          onClick={() => handleRemove(membership)}
                          className="text-xs text-[#9F1D1D] hover:underline"
                        >
                          Retirer
                        </button>
                      )}
                    </td>
                  )}
                </tr>
              );
            })}
          </tbody>
        </table>
      </div>
    </div>
  );
}

function InviteForm({ onInvited }: { onInvited: () => void }) {
  const [email, setEmail] = useState("");
  const [role, setRole] = useState("editor");
  const [error, setError] = useState<string | null>(null);
  const [isSubmitting, setIsSubmitting] = useState(false);

  async function handleSubmit(event: React.FormEvent) {
    event.preventDefault();
    setError(null);
    setIsSubmitting(true);

    try {
      await membershipsApi.invite({ email, role });
      onInvited();
    } catch (err) {
      setError(err instanceof ApiError ? err.message : "Une erreur est survenue.");
    } finally {
      setIsSubmitting(false);
    }
  }

  return (
    <form
      onSubmit={handleSubmit}
      noValidate
      className="mb-4 flex flex-wrap items-end gap-3 rounded-lg border border-border dark:border-slate-800 bg-white dark:bg-slate-900 p-4 shadow-sm"
    >
      <div className="min-w-[200px] flex-1">
        <FormField id="invite-email" label="Adresse e-mail">
          <input
            id="invite-email"
            type="email"
            required
            value={email}
            onChange={(event) => setEmail(event.target.value)}
            className="w-full rounded-md border border-border dark:border-slate-700 bg-white dark:bg-slate-800 text-slate-900 dark:text-white px-3 py-2 text-sm focus:border-indigo focus:outline-none"
          />
        </FormField>
      </div>

      <div>
        <FormField id="invite-role" label="Role">
          <select
            id="invite-role"
            value={role}
            onChange={(event) => setRole(event.target.value)}
            className="rounded-md border border-border dark:border-slate-700 bg-white dark:bg-slate-800 text-slate-900 dark:text-white px-3 py-2 text-sm"
          >
            {roleOptions.map((option) => (
              <option key={option.value} value={option.value}>
                {option.label}
              </option>
            ))}
          </select>
        </FormField>
      </div>

      <Button type="submit" disabled={isSubmitting || !email}>
        {isSubmitting ? "Envoi..." : "Envoyer l invitation"}
      </Button>

      {error && (
        <p role="alert" className="w-full text-sm text-[#9F1D1D]">
          {error}
        </p>
      )}
    </form>
  );
}
