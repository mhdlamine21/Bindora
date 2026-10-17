const roleLabels: Record<string, string> = {
  organization_admin: "Administrateur",
  editor: "Editeur",
  reviewer: "Relecteur",
  author: "Auteur",
  translator: "Traducteur",
  analyst: "Analyste",
};

export const roleOptions = Object.entries(roleLabels).map(([value, label]) => ({ value, label }));

export function RoleBadge({ role }: { role: string }) {
  return (
    <span className="inline-flex items-center rounded-full bg-surface-light px-2.5 py-0.5 text-xs font-medium text-text-slate">
      {roleLabels[role] ?? role}
    </span>
  );
}
