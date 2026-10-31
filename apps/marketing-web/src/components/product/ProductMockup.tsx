import { MessageCircle, Calendar, ImageOff } from "lucide-react";
import { StatusBadge } from "@/components/ui/Badge";

interface ProductMockupProps {
  title: string;
  status: string;
  organization: string;
  reviewComment?: string;
  scheduledLabel?: string;
  missingAltText?: boolean;
}

// reproduit une vraie carte de contenu telle qu elle apparait dans
// admin-web, jamais un graphique abstrait ou une icone generique
export function ProductMockup({
  title,
  status,
  organization,
  reviewComment,
  scheduledLabel,
  missingAltText,
}: ProductMockupProps) {
  return (
    <div className="w-full max-w-sm rounded-xl border border-border bg-surface-warm p-5 shadow-[var(--shadow-medium)]">
      <div className="flex items-start justify-between gap-3">
        <div>
          <p className="text-xs text-text-muted">{organization}</p>
          <h3 className="mt-0.5 text-sm font-medium text-ink">{title}</h3>
        </div>
        <StatusBadge status={status} />
      </div>

      {reviewComment && (
        <div className="mt-4 flex items-start gap-2 rounded-lg bg-surface-light p-3">
          <MessageCircle size={15} className="mt-0.5 shrink-0 text-indigo" aria-hidden="true" />
          <p className="text-xs leading-relaxed text-text-slate">{reviewComment}</p>
        </div>
      )}

      {scheduledLabel && (
        <div className="mt-3 flex items-center gap-2 text-xs text-text-muted">
          <Calendar size={14} aria-hidden="true" />
          <span>{scheduledLabel}</span>
        </div>
      )}

      {missingAltText && (
        <div className="mt-3 flex items-center gap-2 text-xs text-[#9F1D1D]">
          <ImageOff size={14} aria-hidden="true" />
          <span>Texte alternatif manquant sur l image de couverture</span>
        </div>
      )}
    </div>
  );
}
