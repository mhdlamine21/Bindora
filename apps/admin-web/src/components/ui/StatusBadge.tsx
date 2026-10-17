import { STATUS_LABELS } from "@/lib/content-workflow";

const styles: Record<string, string> = {
  draft: "bg-surface-light text-text-slate",
  in_review: "bg-[#FAEEDA] text-[#854F0B]",
  changes_requested: "bg-[#FBE7E7] text-[#9F1D1D]",
  approved: "bg-[#E6F1FB] text-[#185FA5]",
  scheduled: "bg-[#EDE9FE] text-indigo",
  published: "bg-[#E1F5EE] text-published",
  archived: "bg-surface-light text-text-muted",
};

export function StatusBadge({ status }: { status: string }) {
  return (
    <span
      className={`inline-flex items-center rounded-full px-2.5 py-0.5 text-xs font-medium ${styles[status] ?? styles.draft}`}
    >
      {STATUS_LABELS[status] ?? status}
    </span>
  );
}
