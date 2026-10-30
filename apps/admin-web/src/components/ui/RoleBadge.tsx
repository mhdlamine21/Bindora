const roleLabels: Record<string, string> = {
  organization_admin: "Administrateur",
  editor: "Éditeur",
  reviewer: "Relecteur",
  author: "Auteur",
  translator: "Traducteur",
  analyst: "Analyste",
};

export const roleOptions = Object.entries(roleLabels).map(([value, label]) => ({ value, label }));

export function RoleBadge({ role }: { role: string }) {
  return (
    <span className="inline-flex items-center rounded-full bg-slate-100 px-2.5 py-0.5 text-xs font-semibold text-slate-700 dark:bg-slate-800 dark:text-slate-300 dark:border dark:border-slate-700 transition-colors">
      {roleLabels[role] ?? role}
    </span>
  );
}
