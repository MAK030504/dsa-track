"use client";

import { Suspense, useCallback, useEffect, useState } from "react";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import { signOutOrganizer } from "@/app/admin/actions";
import { OrganizerLogin } from "@/components/organizer-login";

interface Participant {
  id: string;
  displayName: string;
  email: string;
  phone: string;
  githubUsername: string;
  repositoryUrl: string;
  registrationStatus: string;
  lastSyncedAt: string | null;
}

export function AdminDashboard({
  isOrganizer,
  viewerEmail,
  googleConfigured,
}: {
  isOrganizer: boolean;
  viewerEmail: string | null;
  googleConfigured: boolean;
}) {
  const [participants, setParticipants] = useState<Participant[]>([]);
  const [logs, setLogs] = useState<
    Array<{
      id: string;
      status: string;
      repositoryUrl: string | null;
      problemsDiscovered: number;
      errorMessage: string | null;
      startedAt: string;
    }>
  >([]);
  const [message, setMessage] = useState("");
  const [loading, setLoading] = useState(false);

  const load = useCallback(async () => {
    const res = await fetch("/api/admin/overview");
    if (!res.ok) return;
    const data = (await res.json()) as {
      participants: Participant[];
      logs: typeof logs;
    };
    setParticipants(data.participants);
    setLogs(data.logs);
  }, []);

  useEffect(() => {
    void load();
  }, [load]);

  async function setStatus(id: string, status: string) {
    setLoading(true);
    setMessage("");
    const res = await fetch(`/api/admin/participants/${id}`, {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ status }),
    });
    setLoading(false);
    if (!res.ok) {
      setMessage("Action failed. Are you signed in as an organizer?");
      return;
    }
    await load();
  }

  async function runSync() {
    setLoading(true);
    setMessage("");
    const res = await fetch("/api/sync", { method: "POST" });
    const data = (await res.json()) as { error?: string; summary?: string };
    setLoading(false);
    if (!res.ok) {
      setMessage(data.error ?? "Sync failed.");
      return;
    }
    setMessage(data.summary ?? "Sync complete.");
    await load();
  }

  if (!isOrganizer) {
    return (
      <Suspense
        fallback={
          <p className="text-sm text-muted-foreground">Loading sign-in…</p>
        }
      >
        <OrganizerLogin googleConfigured={googleConfigured} />
      </Suspense>
    );
  }

  return (
    <div className="space-y-6">
      <Card>
        <CardHeader className="flex flex-row flex-wrap items-center justify-between gap-4">
          <div>
            <CardTitle>League operations</CardTitle>
            {viewerEmail && (
              <p className="text-sm font-normal text-muted-foreground">
                Signed in as {viewerEmail}
              </p>
            )}
          </div>
          <div className="flex flex-wrap gap-2">
            <Button onClick={runSync} disabled={loading}>
              Run full sync
            </Button>
            <form action={signOutOrganizer}>
              <Button type="submit" variant="outline" disabled={loading}>
                Sign out
              </Button>
            </form>
          </div>
        </CardHeader>
        {message && (
          <CardContent className="pt-0 text-sm text-muted-foreground">{message}</CardContent>
        )}
      </Card>

      <Card>
        <CardHeader>
          <CardTitle>Participants</CardTitle>
        </CardHeader>
        <CardContent className="overflow-x-auto">
          <Table>
            <TableHeader>
              <TableRow>
                <TableHead>Name</TableHead>
                <TableHead>WhatsApp</TableHead>
                <TableHead>Status</TableHead>
                <TableHead>Repository</TableHead>
                <TableHead className="text-right">Actions</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {participants.map((p) => (
                <TableRow key={p.id}>
                  <TableCell>
                    <div className="font-medium">{p.displayName}</div>
                    <div className="text-xs text-muted-foreground">{p.email}</div>
                  </TableCell>
                  <TableCell className="text-sm whitespace-nowrap">
                    {p.phone ? (
                      <a
                        href={`https://wa.me/${p.phone.replace(/\D/g, "")}`}
                        className="text-primary underline"
                        target="_blank"
                        rel="noreferrer"
                      >
                        {p.phone}
                      </a>
                    ) : (
                      <span className="text-muted-foreground">—</span>
                    )}
                  </TableCell>
                  <TableCell>{p.registrationStatus}</TableCell>
                  <TableCell className="max-w-[200px] truncate text-xs">
                    <a href={p.repositoryUrl} className="underline" target="_blank" rel="noreferrer">
                      {p.repositoryUrl}
                    </a>
                  </TableCell>
                  <TableCell className="space-x-1 text-right">
                    {p.registrationStatus === "pending" && (
                      <>
                        <Button
                          size="sm"
                          variant="secondary"
                          disabled={loading}
                          onClick={() => setStatus(p.id, "approved")}
                        >
                          Approve
                        </Button>
                        <Button
                          size="sm"
                          variant="outline"
                          disabled={loading}
                          onClick={() => setStatus(p.id, "rejected")}
                        >
                          Reject
                        </Button>
                      </>
                    )}
                    {p.registrationStatus === "approved" && (
                      <Button
                        size="sm"
                        variant="outline"
                        disabled={loading}
                        onClick={() => setStatus(p.id, "suspended")}
                      >
                        Suspend
                      </Button>
                    )}
                  </TableCell>
                </TableRow>
              ))}
            </TableBody>
          </Table>
        </CardContent>
      </Card>

      <Card>
        <CardHeader>
          <CardTitle>Recent sync logs</CardTitle>
        </CardHeader>
        <CardContent className="overflow-x-auto">
          <Table>
            <TableHeader>
              <TableRow>
                <TableHead>Started</TableHead>
                <TableHead>Status</TableHead>
                <TableHead>Discovered</TableHead>
                <TableHead>Error</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {logs.map((log) => (
                <TableRow key={log.id}>
                  <TableCell className="text-xs">{log.startedAt}</TableCell>
                  <TableCell>{log.status}</TableCell>
                  <TableCell>{log.problemsDiscovered}</TableCell>
                  <TableCell className="max-w-xs truncate text-xs text-destructive">
                    {log.errorMessage}
                  </TableCell>
                </TableRow>
              ))}
            </TableBody>
          </Table>
        </CardContent>
      </Card>
    </div>
  );
}