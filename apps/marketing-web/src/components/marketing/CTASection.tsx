import { Button } from "@/components/ui/Button";

interface CTASectionProps {
  title: string;
  description: string;
  primaryLabel: string;
  primaryHref: string;
}

export function CTASection({ title, description, primaryLabel, primaryHref }: CTASectionProps) {
  return (
    <div className="rounded-2xl bg-ink px-6 py-12 text-center sm:px-12 sm:py-16">
      <h2 className="text-2xl font-medium text-white sm:text-3xl">{title}</h2>
      <p className="mx-auto mt-3 max-w-lg text-sm text-slate-300">{description}</p>
      <div className="mt-6 flex justify-center">
        <Button href={primaryHref} className="bg-white text-ink hover:bg-slate-100">
          {primaryLabel}
        </Button>
      </div>
    </div>
  );
}
