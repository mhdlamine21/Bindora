import Link from "next/link";
import { primaryNav } from "@/content/navigation";
import { Button } from "@/components/ui/Button";

interface MobileNavProps {
  onNavigate: () => void;
}

export function MobileNav({ onNavigate }: MobileNavProps) {
  return (
    <div id="mobile-nav" className="border-t border-border bg-surface-warm px-4 py-4 lg:hidden">
      <ul className="flex flex-col gap-1">
        {primaryNav.map((item) => (
          <li key={item.href}>
            <Link
              href={item.href}
              onClick={onNavigate}
              className="block rounded-md px-3 py-2.5 text-sm text-text-slate hover:bg-surface-light hover:text-ink"
            >
              {item.label}
            </Link>
          </li>
        ))}
      </ul>

      <div className="mt-4 flex flex-col gap-2 border-t border-border pt-4">
        <a
          href={`${process.env.NEXT_PUBLIC_ADMIN_URL ?? "http://localhost:3000"}/login`}
          onClick={onNavigate}
          className="px-3 py-2 text-center text-sm text-text-muted"
        >
          Se connecter
        </a>
        <Button href="/contact" className="w-full">
          Explorer la demo
        </Button>
      </div>
    </div>
  );
}
