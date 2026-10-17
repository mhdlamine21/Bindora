import type { Metadata } from "next";
import { CheckCircle2 } from "lucide-react";
import { SectionHeading } from "@/components/marketing/SectionHeading";

export const metadata: Metadata = { title: "Statut du service" };

const services = [
  { name: "API Bindora", status: "Operationnel" },
  { name: "Administration", status: "Operationnel" },
  { name: "Sites publics des organisations", status: "Operationnel" },
  { name: "Envoi d e-mails", status: "Operationnel" },
];

export default function StatusPage() {
  return (
    <section className="mx-auto max-w-2xl px-4 py-16 sm:px-6 sm:py-20">
      <SectionHeading eyebrow="Statut" title="Statut du service" />

      <ul className="mt-8 divide-y divide-border rounded-xl border border-border bg-white">
        {services.map((service) => (
          <li key={service.name} className="flex items-center justify-between px-5 py-4">
            <span className="text-sm text-ink">{service.name}</span>
            <span className="flex items-center gap-1.5 text-sm text-published">
              <CheckCircle2 size={16} aria-hidden="true" />
              {service.status}
            </span>
          </li>
        ))}
      </ul>

      <p className="mt-6 text-xs text-text-muted">
        Page de statut manuelle a ce stade, aucun monitoring automatise relie pour le
        moment.
      </p>
    </section>
  );
}
