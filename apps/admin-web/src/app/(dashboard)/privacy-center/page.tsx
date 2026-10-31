"use client";

import { useEffect, useState } from "react";
import { privacyRequestsApi, type PrivacyRequestItem, ApiError } from "@/lib/api-client";
import { Skeleton } from "@/components/ui/Skeleton";
import { EmptyState, ErrorState } from "@/components/ui/States";

const STATUS_LABELS: Record<string, string> = {
  received: "Recue",
  identity_check: "Verification identite",
  in_progress: "En cours",
  completed: "Terminee",
  rejected: "Rejetee",
};

type PageState =
  | { kind: "loading" }
  | { kind: "forbidden" }
  | { kind: "error" }
  | { kind: "ready"; requests: PrivacyRequestItem[] };

export default function PrivacyCenterPage() {
  const [state, setState] = useState<PageState>({ kind: "loading" });

  useEffect(() => {
    privacyRequestsApi
      .list()
      .then((result) => setState({ kind: "ready", requests: result.data }))
      .catch((error) => {
        if (error instanceof ApiError && error.status === 403) {
          setState({ kind: "forbidden" });
        } else {
          setState({ kind: "error" });
        }
      });
  }, []);

  async function updateStatus(id: number, status: string) {
    await privacyRequestsApi.updateStatus(id, status);

    setState((current) =>
      current.kind === "ready"
        ? {
            kind: "ready",
            requests: current.requests.map((item) =>
              item.id === id ? { ...item, status } : item
            ),
          }
        : current
    );
  }

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 border-b border-slate-200/80 dark:border-slate-800 pb-5">
        <div>
          <h1 className="text-2xl font-bold tracking-tight text-slate-900 dark:text-white">
            Centre de confidentialite
          </h1>
          <p className="mt-1 text-xs text-slate-500 dark:text-slate-400">
            Traitement des demandes d exercice de droits RGPD (acces, rectification, suppression).
          </p>
        </div>
      </div>

      {state.kind === "loading" && <Skeleton className="h-48" />}

      {state.kind === "forbidden" && (
        <ErrorState message="Cette section est reservee aux administrateurs de l organisation." />
      )}

      {state.kind === "error" && (
        <ErrorState message="Impossible de charger les demandes. Reessayez dans un instant." />
      )}

      {state.kind === "ready" && state.requests.length === 0 && (
        <EmptyState message="Aucune demande pour le moment." />
      )}

      {state.kind === "ready" && state.requests.length > 0 && (
        <div className="overflow-x-auto rounded-lg border border-border dark:border-slate-800 bg-white dark:bg-slate-900 shadow-sm">
          <table className="w-full border-collapse text-sm">
            <thead>
              <tr className="border-b border-border dark:border-slate-800 bg-surface-light dark:bg-slate-950 text-left text-text-muted dark:text-slate-400">
                <th scope="col" className="px-4 py-3 font-medium">E-mail</th>
                <th scope="col" className="px-4 py-3 font-medium">Type</th>
                <th scope="col" className="px-4 py-3 font-medium">Statut</th>
                <th scope="col" className="px-4 py-3 font-medium">Action</th>
              </tr>
            </thead>
            <tbody>
              {state.requests.map((request) => (
                <tr key={request.id} className="border-b border-border dark:border-slate-800 last:border-0 hover:bg-slate-50/50 dark:hover:bg-slate-800/30 transition-colors">
                  <td className="px-4 py-3 text-text-slate dark:text-slate-200">{request.requester_email}</td>
                  <td className="px-4 py-3 text-text-slate dark:text-slate-200">{request.type}</td>
                  <td className="px-4 py-3 text-text-slate dark:text-slate-200">
                    {STATUS_LABELS[request.status] ?? request.status}
                  </td>
                  <td className="px-4 py-3">
                    <label className="sr-only" htmlFor={`status-${request.id}`}>
                      Changer le statut de la demande de {request.requester_email}
                    </label>
                    <select
                      id={`status-${request.id}`}
                      value={request.status}
                      onChange={(event) => updateStatus(request.id, event.target.value)}
                      className="rounded-md border border-border dark:border-slate-700 bg-white dark:bg-slate-800 text-slate-900 dark:text-slate-200 px-2 py-1 text-xs"
                    >
                      {Object.entries(STATUS_LABELS).map(([value, label]) => (
                        <option key={value} value={value}>
                          {label}
                        </option>
                      ))}
                    </select>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </div>
  );
}
