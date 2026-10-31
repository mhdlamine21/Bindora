/**
 * Définition et utilitaires du cycle de vie des contenus éditoriaux (Workflow).
 *
 * Ce fichier est le miroir exact de ContentWorkflow.php côté API Laravel.
 * Règle d'architecture : le serveur backend reste la seule autorité d'exécution,
 * ce module frontend sert exclusivement à déterminer les transitions visuelles,
 * les colonnes du Kanban et les boutons d'action disponibles pour l'utilisateur.
 */

/**
 * Matrice miroir des transitions d'états autorisées.
 * Indexée par statut de départ, puis par statut cible, avec la liste des rôles habilités.
 */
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

/**
 * Calcule la liste des statuts vers lesquels un utilisateur peut faire progresser un contenu.
 *
 * @param status Statut actuel du contenu ('draft', 'in_review', etc.)
 * @param role Rôle actif de l'utilisateur au sein de l'organisation ('author', 'editor', etc.)
 * @returns Tableau ordonné des statuts de destination autorisés
 */
export function getAllowedTransitions(status: string, role: string | undefined): string[] {
  if (!role) return [];

  const transitions = TRANSITIONS[status] ?? {};

  return Object.entries(transitions)
    .filter(([, roles]) => roles.includes(role))
    .map(([to]) => to);
}

/**
 * Liste complète et séquentielle des statuts possibles pour un contenu éditorial.
 * Sert notamment à initialiser les colonnes du tableau Kanban.
 */
export const WORKFLOW_STATUSES = [
  "draft",
  "in_review",
  "changes_requested",
  "approved",
  "scheduled",
  "published",
  "archived",
] as const;

/**
 * Libellés utilisateurs en français pour chaque statut de publication.
 */
export const STATUS_LABELS: Record<string, string> = {
  draft: "Brouillon",
  in_review: "Relecture",
  changes_requested: "Modifications",
  approved: "Approuve",
  scheduled: "Programme",
  published: "Publie",
  archived: "Archive",
};
