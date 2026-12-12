"use server";

import { signOut } from "@/auth";

export async function signOutOrganizer() {
  await signOut({ redirectTo: "/admin" });
}