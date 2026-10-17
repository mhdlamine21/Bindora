// miroir exact de app/support/workflow/contentworkflow.php cote backend
// le backend reste la seule source de verite pour l autorisation reelle,
// ce miroir sert uniquement a decider quels boutons afficher, jamais a
// se substituer a la verification serveur
const TRANSITIONS: Record<string, Record<string, string[]>> = {
  draft: { in_review: ["author", "editor", "organization_admin"] },
  in_review: {
    changes_requested: ["reviewer", "organization_admin"],
    approved: ["reviewer", "organization_admin"],
  },
  changes_requested: { in_review: ["author", "editor", "organization_admin"] },
  approved: {
    scheduled: ["editor", "organization_admin"],
    published: ["editor", "organization_admin"],
  },
  scheduled: { published: ["editor", "organization_admin"] },
  published: { archived: ["organization_admin"] },
};

export function getAllowedTransitions(status: string, role: string | undefined): string[] {
  if (!role) return [];

  const transitions = TRANSITIONS[status] ?? {};

  return Object.entries(transitions)
    .filter(([, roles]) => roles.includes(role))
    .map(([to]) => to);
}

export const WORKFLOW_STATUSES = [
  "draft",
  "in_review",
  "changes_requested",
  "approved",
  "scheduled",
  "published",
  "archived",
] as const;

export const STATUS_LABELS: Record<string, string> = {
  draft: "Brouillon",
  in_review: "Relecture",
  changes_requested: "Modifications",
  approved: "Approuve",
  scheduled: "Programme",
  published: "Publie",
  archived: "Archive",
};
