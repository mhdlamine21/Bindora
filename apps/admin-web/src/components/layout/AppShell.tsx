import { Sidebar } from "@/components/layout/Sidebar";
import { AdminHeader } from "@/components/layout/AdminHeader";

export function AppShell({ children }: { children: React.ReactNode }) {
  return (
    <div className="min-h-screen bg-surface-warm dark:bg-slate-950 text-ink dark:text-slate-100 transition-colors">
      <Sidebar />
      <div
        style={{ marginLeft: "var(--sidebar-width)" }}
        className="min-h-screen flex flex-col"
      >
        <AdminHeader />
        <main className="flex-1 px-8 py-8">
          {children}
        </main>
      </div>
    </div>
  );
}
