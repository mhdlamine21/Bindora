import { Inbox, AlertTriangle, LoaderCircle } from "lucide-react";

export function EmptyState({ message }: { message: string }) {
  return (
    <div className="flex flex-col items-center gap-2 py-12 text-center">
      <Inbox size={28} className="text-text-muted" aria-hidden="true" />
      <p className="text-sm text-text-muted">{message}</p>
    </div>
  );
}

export function ErrorState({ message }: { message: string }) {
  return (
    <div role="alert" className="flex flex-col items-center gap-2 py-12 text-center">
      <AlertTriangle size={28} className="text-[#9F1D1D]" aria-hidden="true" />
      <p className="text-sm text-text-slate">{message}</p>
    </div>
  );
}

export function LoadingState({ message }: { message: string }) {
  return (
    <div role="status" className="flex flex-col items-center gap-2 py-12 text-center">
      <LoaderCircle size={24} className="animate-spin text-indigo" aria-hidden="true" />
      <p className="text-sm text-text-muted">{message}</p>
    </div>
  );
}
