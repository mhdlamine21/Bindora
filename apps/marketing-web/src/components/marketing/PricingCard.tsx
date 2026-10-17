import { Check } from "lucide-react";
import { Button } from "@/components/ui/Button";
import type { PricingPlan } from "@/content/pricing";
import { cn } from "@/lib/utils";

export function PricingCard({ plan }: { plan: PricingPlan }) {
  return (
    <div
      className={cn(
        "flex flex-col rounded-xl border p-6",
        plan.highlighted ? "border-indigo bg-white shadow-[var(--shadow-elevated)]" : "border-border bg-white"
      )}
    >
      <h3 className="text-sm font-medium text-ink">{plan.name}</h3>
      <p className="mt-3 text-3xl font-medium text-ink">
        {plan.price === "—" || plan.price === "Sur devis" ? plan.price : `${plan.price} €`}
        {plan.period && <span className="text-sm text-text-muted"> / {plan.period}</span>}
      </p>
      <p className="mt-2 text-sm text-text-muted">{plan.description}</p>

      <ul className="mt-5 flex flex-1 flex-col gap-2.5">
        {plan.features.map((feature) => (
          <li key={feature} className="flex items-start gap-2 text-sm text-text-slate">
            <Check size={16} className="mt-0.5 shrink-0 text-published" aria-hidden="true" />
            {feature}
          </li>
        ))}
      </ul>

      <Button href="/contact" variant={plan.highlighted ? "primary" : "secondary"} className="mt-6">
        {plan.cta}
      </Button>
    </div>
  );
}
