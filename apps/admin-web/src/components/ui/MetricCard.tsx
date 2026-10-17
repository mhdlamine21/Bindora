import Link from "next/link";
import type { LucideIcon } from "lucide-react";

interface MetricCardProps {
  label: string;
  value: number;
  href: string;
  icon: LucideIcon;
}

export function MetricCard({ label, value, href, icon: Icon }: MetricCardProps) {
  return (
    <Link
      href={href}
      className="flex flex-col gap-3 rounded-lg border border-border bg-white p-5 transition-colors hover:border-indigo"
    >
      <Icon size={18} className="text-indigo" aria-hidden="true" />
      <div>
        <p className="text-2xl font-medium text-ink">{value}</p>
        <p className="text-sm text-text-muted">{label}</p>
      </div>
    </Link>
  );
}
