import { Suspense } from "react";
import AdminShell from "@/components/admin/AdminShell";

export default function AdminLayout({ children }) {
  return (
    <Suspense
      fallback={
        <div className="flex min-h-screen items-center justify-center bg-transparent text-sm font-medium text-[var(--cb-muted)]">
          Loading Owner CMS...
        </div>
      }
    >
      <AdminShell>{children}</AdminShell>
    </Suspense>
  );
}
