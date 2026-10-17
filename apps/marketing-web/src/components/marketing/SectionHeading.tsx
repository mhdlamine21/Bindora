import { cn } from "@/lib/utils";

interface SectionHeadingProps {
  eyebrow?: string;
  title: string;
  description?: string;
  align?: "left" | "center";
  className?: string;
}

export function SectionHeading({
  eyebrow,
  title,
  description,
  align = "left",
  className,
}: SectionHeadingProps) {
  return (
    <div className={cn("max-w-2xl", align === "center" && "mx-auto text-center", className)}>
      {eyebrow && (
        <span className="inline-flex items-center rounded-full bg-indigo-50 border border-indigo-200/60 px-3 py-1 text-xs font-semibold uppercase tracking-wider text-indigo-700 mb-2 shadow-2xs">
          {eyebrow}
        </span>
      )}
      <h2 className="mt-2 text-2xl font-medium tracking-tight text-ink sm:text-3xl">{title}</h2>
      {description && <p className="mt-3 text-base text-text-muted">{description}</p>}
    </div>
  );
}
