import type { MessyItem } from "@/content/homepage";

export function ContentCard({ item }: { item: MessyItem }) {
  return (
    <div className="rounded-lg border border-border bg-surface-warm p-4 shadow-[var(--shadow-subtle)]">
      <p className="text-xs font-medium text-text-muted">{item.source}</p>
      <p className="mt-1.5 text-sm text-text-slate">{item.text}</p>
    </div>
  );
}
