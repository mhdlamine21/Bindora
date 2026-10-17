import { cn } from "@/lib/utils";

interface BadgeProps {
  children: React.ReactNode;
  className?: string;
}

export function Badge({ children, className }: BadgeProps) {
  return (
    <span
      className={cn(
        "inline-flex items-center rounded-full bg-surface-light px-2.5 py-0.5 text-xs font-medium text-text-slate",
        className
      )}
    >
      {children}
    </span>
  );
}

type MaturityStatus = "mvp" | "v2" | "v3";

const maturityLabels: Record<MaturityStatus, string> = {
  mvp: "Disponible",
  v2: "Prevu V2",
  v3: "Prevu V3",
};

const maturityStyles: Record<MaturityStatus, string> = {
  mvp: "bg-[#E1F5EE] text-published",
  v2: "bg-[#FAEEDA] text-[#854F0B]",
  v3: "bg-surface-light text-text-muted",
};

// distingue clairement disponible / planifie v2 / planifie v3, exigence
// explicite du document, jamais presenter une fonctionnalite future
// comme deja implementee
export function MaturityBadge({ status }: { status: MaturityStatus }) {
  return <Badge className={maturityStyles[status]}>{maturityLabels[status]}</Badge>;
}

// statuts de workflow reels, meme vocabulaire que l application
const workflowStyles: Record<string, string> = {
  draft: "bg-surface-light text-text-slate",
  in_review: "bg-[#FAEEDA] text-[#854F0B]",
  changes_requested: "bg-[#FBE7E7] text-[#9F1D1D]",
  approved: "bg-[#E6F1FB] text-[#185FA5]",
  scheduled: "bg-[#EDE9FE] text-indigo",
  published: "bg-[#E1F5EE] text-published",
  archived: "bg-surface-light text-text-muted",
};

const workflowLabels: Record<string, string> = {
  draft: "Brouillon",
  in_review: "En relecture",
  changes_requested: "Modifications demandees",
  approved: "Approuve",
  scheduled: "Programme",
  published: "Publie",
  archived: "Archive",
};

export function StatusBadge({ status }: { status: string }) {
  return (
    <Badge className={workflowStyles[status] ?? workflowStyles.draft}>
      {workflowLabels[status] ?? status}
    </Badge>
  );
}
