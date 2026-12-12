import { Suspense } from "react";
import { AdminShell } from "@/components/admin-shell";

export default function AdminPage() {
  return (
    <div className="space-y-6">
      <div className="space-y-2 text-center sm:text-left">
        <h1 className="text-2xl font-bold tracking-tight sm:text-3xl">
          Organizer dashboard
        </h1>
        <p className="text-sm text-muted-foreground sm:text-base">
          Approve registrations, review sync health, and run synchronization.
        </p>
      </div>
      <Suspense fallback={<p className="text-sm text-muted-foreground">Loading dashboard…</p>}>
        <AdminShell />
      </Suspense>
    </div>
  );
}