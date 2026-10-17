"use client";

import type { Content } from "@/lib/api-client";
import { getAllowedTransitions, STATUS_LABELS } from "@/lib/content-workflow";

interface ContentCardProps {
  content: Content;
  myRole: string | undefined;
  onOpen: () => void;
  onMove: (to: string) => void;
}

// decision assumee : un select natif pour deplacer une carte plutot qu un
// glisser-depose. un select est nativement accessible au clavier et aux
// lecteurs d ecran sans bibliotheque supplementaire ni code de focus
// personnalise, impossible a verifier visuellement dans ce bac a sable
// sans navigateur reel. le drag and drop peut etre ajoute plus tard en
// complement, jamais en remplacement de cette option clavier
export function ContentCard({ content, myRole, onOpen, onMove }: ContentCardProps) {
  const allowedTransitions = getAllowedTransitions(content.status, myRole);

  return (
    <div className="rounded-lg border border-border bg-white p-3 shadow-[var(--shadow-subtle)]">
      <button
        type="button"
        onClick={onOpen}
        className="block w-full text-left text-sm font-medium text-ink hover:text-indigo"
      >
        {content.title}
      </button>

      {content.author && (
        <p className="mt-1 text-xs text-text-muted">{content.author.name}</p>
      )}

      {allowedTransitions.length > 0 && (
        <label className="mt-2.5 block">
          <span className="sr-only">Deplacer « {content.title} » vers</span>
          <select
            value={content.status}
            onChange={(event) => onMove(event.target.value)}
            className="w-full rounded-md border border-border bg-surface-light px-2 py-1 text-xs text-text-slate"
          >
            <option value={content.status}>{STATUS_LABELS[content.status]}</option>
            {allowedTransitions.map((status) => (
              <option key={status} value={status}>
                Deplacer vers {STATUS_LABELS[status]}
              </option>
            ))}
          </select>
        </label>
      )}
    </div>
  );
}
