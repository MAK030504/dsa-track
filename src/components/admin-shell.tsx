import { connection } from "next/server";
import { AdminDashboard } from "@/components/admin-dashboard";
import { isOrganizer } from "@/lib/organizer";

export async function AdminShell() {
  await connection();
  const organizer = await isOrganizer();
  return <AdminDashboard isOrganizer={organizer} />;
}