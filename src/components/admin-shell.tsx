import { connection } from "next/server";
import { AdminDashboard } from "@/components/admin-dashboard";
import { getViewerEmail, isOrganizer } from "@/lib/organizer";
import { googleAuthConfigured } from "@/auth";

export async function AdminShell() {
  await connection();
  const [organizer, viewerEmail] = await Promise.all([
    isOrganizer(),
    getViewerEmail(),
  ]);
  return (
    <AdminDashboard
      isOrganizer={organizer}
      viewerEmail={viewerEmail}
      googleConfigured={googleAuthConfigured()}
    />
  );
}