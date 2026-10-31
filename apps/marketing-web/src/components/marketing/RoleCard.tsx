import type { TeamScenario } from "@/content/homepage";

export function RoleCard({ scenario }: { scenario: TeamScenario }) {
  return (
    <div className="flex h-full flex-col rounded-lg border border-border bg-surface-warm p-5">
      <p className="text-sm font-medium text-ink">{scenario.role}</p>
      <p className="text-xs text-text-muted">{scenario.organization}</p>
      <p className="mt-3 text-sm leading-relaxed text-text-slate">{scenario.scenario}</p>
    </div>
  );
}
