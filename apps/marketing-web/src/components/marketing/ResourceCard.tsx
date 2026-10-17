import type { Resource } from "@/content/resources";
import { Badge } from "@/components/ui/Badge";

export function ResourceCard({ resource }: { resource: Resource }) {
  return (
    <article className="flex h-full flex-col rounded-lg border border-border bg-white p-5">
      <Badge>{resource.category}</Badge>
      <h3 className="mt-3 text-sm font-medium text-ink">{resource.title}</h3>
      <p className="mt-2 text-sm leading-relaxed text-text-muted">{resource.summary}</p>
    </article>
  );
}
