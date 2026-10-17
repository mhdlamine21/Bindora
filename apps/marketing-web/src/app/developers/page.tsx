import type { Metadata } from "next";
import { SectionHeading } from "@/components/marketing/SectionHeading";
import { MaturityBadge } from "@/components/ui/Badge";

export const metadata: Metadata = {
  title: "Developpeurs",
  description: "Architecture API-first, REST versionnee, webhooks et cles API a venir.",
};

const capabilities = [
  { title: "API REST versionnee (/api/v1)", status: "mvp" as const, note: "Deja utilisee par nos propres applications." },
  { title: "Authentification par cookie securise", status: "mvp" as const, note: "Sessions httponly, jamais de token expose au frontend." },
  { title: "Documentation publique (OpenAPI)", status: "v2" as const, note: "Publiee une fois les endpoints stabilises par l usage reel." },
  { title: "Cles API avec portee limitee", status: "v3" as const, note: "Pour des integrations tierces authentifiees independamment." },
  { title: "Webhooks signes", status: "v3" as const, note: "Pour notifier un systeme externe des publications." },
];

export default function DevelopersPage() {
  return (
    <>
      <section className="mx-auto max-w-3xl px-4 py-16 text-center sm:px-6 sm:py-20">
        <SectionHeading
          eyebrow="Developpeurs"
          title="Une architecture API-first, construite honnetement"
          description="Bindora separe strictement son API de ses interfaces. Voici precisement ce qui existe aujourd hui et ce qui est planifie."
          align="center"
        />
      </section>

      <section className="mx-auto max-w-3xl px-4 pb-20 sm:px-6">
        <ul className="divide-y divide-border rounded-xl border border-border bg-white">
          {capabilities.map((capability) => (
            <li key={capability.title} className="flex flex-wrap items-start justify-between gap-3 p-5">
              <div>
                <p className="text-sm font-medium text-ink">{capability.title}</p>
                <p className="mt-1 text-sm text-text-muted">{capability.note}</p>
              </div>
              <MaturityBadge status={capability.status} />
            </li>
          ))}
        </ul>

        <p className="mt-6 text-sm text-text-muted">
          Aucun endpoint liste ici n est invente : chacun correspond a une route reellement
          implementee ou explicitement planifiee dans notre feuille de route.
        </p>
      </section>
    </>
  );
}
