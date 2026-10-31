import { Badge } from "@/components/ui/Badge";

interface TestimonialPlaceholderProps {
  context: string;
  note: string;
}

// jamais de nom, d entreprise ou de citation presentee comme reelle,
// exigence explicite du document : honnetete plutot que preuve sociale
// fabriquee
export function TestimonialPlaceholder({ context, note }: TestimonialPlaceholderProps) {
  return (
    <div className="rounded-lg border border-dashed border-border bg-surface-warm p-5">
      <Badge>Acces anticipe</Badge>
      <p className="mt-3 text-sm leading-relaxed text-text-slate">{note}</p>
      <p className="mt-2 text-xs text-text-muted">{context}</p>
    </div>
  );
}
