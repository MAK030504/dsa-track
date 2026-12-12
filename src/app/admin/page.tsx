import { Suspense } from "react";
import { AdminShell } from "@/components/admin-shell";

export default function AdminPage() {
  return (
    <div className="space-y-6">
      <div className="space-y-2">
        <h1 className="text-3xl font-bold tracking-tight">Organizer dashboard</h1>
        <p className="text-muted-foreground">
          Approve registrations, review sync health, and trigger manual sync runs.
        </p>
      </div>
      <Suspense fallback={<p className="text-sm text-muted-foreground">Loading dashboard…</p>}>
        <AdminShell />
      </Suspense>
    </div>
  );
}