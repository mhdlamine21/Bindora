import { Check } from "lucide-react";
import { workflowSteps } from "@/content/homepage";
import { cn } from "@/lib/utils";

interface WorkflowVisualProps {
  activeKey?: string;
}

// cycle complet draft -> published, avec l etape active mise en avant,
// comprehensible visuellement et pas seulement par la couleur (coche +
// texte), exigence accessibilite explicite du document
export function WorkflowVisual({ activeKey = "published" }: WorkflowVisualProps) {
  const activeIndex = workflowSteps.findIndex((step) => step.key === activeKey);

  return (
    <ol className="flex flex-col gap-0 sm:flex-row sm:items-start sm:gap-2">
      {workflowSteps.map((step, index) => {
        const isDone = index <= activeIndex;

        return (
          <li key={step.key} className="flex flex-1 gap-3 sm:flex-col sm:gap-2">
            <div className="flex flex-col items-center sm:w-full">
              <div
                className={cn(
                  "flex h-8 w-8 shrink-0 items-center justify-center rounded-full border text-xs font-medium",
                  isDone
                    ? "border-indigo bg-indigo text-white"
                    : "border-border bg-surface-warm text-text-muted"
                )}
              >
                {isDone ? <Check size={15} aria-hidden="true" /> : index + 1}
              </div>
              {index < workflowSteps.length - 1 && (
                <div
                  className={cn(
                    "hidden h-px flex-1 sm:mt-4 sm:block sm:w-full",
                    isDone ? "bg-indigo" : "bg-border"
                  )}
                  aria-hidden="true"
                />
              )}
            </div>

            <div className="pb-4 sm:pb-0 sm:text-center">
              <p className="text-sm font-medium text-ink">{step.label}</p>
              <p className="mt-0.5 text-xs text-text-muted sm:max-w-[9rem] sm:mx-auto">
                {step.description}
              </p>
            </div>
          </li>
        );
      })}
    </ol>
  );
}
