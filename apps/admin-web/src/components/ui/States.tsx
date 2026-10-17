import { Inbox, AlertTriangle } from "lucide-react";

export function EmptyState({ message, action }: { message: string; action?: React.ReactNode }) {
  return (
    <div className="flex flex-col items-center gap-3 rounded-lg border border-dashed border-border py-16 text-center">
      <Inbox size={28} className="text-text-muted" aria-hidden="true" />
      <p className="text-sm text-text-muted">{message}</p>
      {action}
    </div>
  );
}

export function ErrorState({ message }: { message: string }) {
  return (
    <div role="alert" className="flex flex-col items-center gap-2 rounded-lg border border-border py-16 text-center">
      <AlertTriangle size={28} className="text-[#9F1D1D]" aria-hidden="true" />
      <p className="text-sm text-text-slate">{message}</p>
    </div>
  );
}
