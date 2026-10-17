import { Sidebar } from "@/components/layout/Sidebar";

export function AppShell({ children }: { children: React.ReactNode }) {
  return (
    <div className="min-h-screen">
      <Sidebar />
      <main
        style={{ marginLeft: "var(--sidebar-width)" }}
        className="min-h-screen bg-surface-warm px-8 py-8"
      >
        {children}
      </main>
    </div>
  );
}
