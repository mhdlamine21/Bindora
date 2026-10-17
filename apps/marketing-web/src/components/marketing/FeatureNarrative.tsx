import { MaturityBadge } from "@/components/ui/Badge";
import type { ProductArea } from "@/content/homepage";
import { cn } from "@/lib/utils";

interface FeatureNarrativeProps {
  area: ProductArea;
  reverse?: boolean;
  visual: React.ReactNode;
}

export function FeatureNarrative({ area, reverse, visual }: FeatureNarrativeProps) {
  return (
    <div className="grid items-center gap-8 sm:grid-cols-2 sm:gap-12">
      <div className={cn(reverse && "sm:order-2")}>
        <span className="text-xs font-medium uppercase tracking-wide text-indigo">
          {area.eyebrow}
        </span>
        <h3 className="mt-2 text-xl font-medium text-ink">{area.title}</h3>
        <p className="mt-3 text-sm leading-relaxed text-text-muted">{area.description}</p>
        <div className="mt-4">
          <MaturityBadge status={area.status} />
        </div>
      </div>

      <div className={cn("flex justify-center", reverse && "sm:order-1")}>{visual}</div>
    </div>
  );
}
