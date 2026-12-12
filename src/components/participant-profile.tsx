import { connection } from "next/server";
import Link from "next/link";
import { Badge } from "@/components/ui/badge";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import {
  buildLeaderboard,
  getParticipant,
  listParticipantProblems,
} from "@/lib/store";
import { formatPkt } from "@/lib/timezone";
import { notFound } from "next/navigation";

export async function ParticipantProfile({ id }: { id: string }) {
  await connection();
  const participant = await getParticipant(id);
  if (!participant) notFound();

  const [problems, overall] = await Promise.all([
    listParticipantProblems(id),
    buildLeaderboard("overall"),
  ]);
  const standing = overall.find((e) => e.participantId === id);

  return (
    <div className="space-y-6">
      <div className="space-y-2">
        <p className="text-sm text-muted-foreground">
          <Link href="/" className="underline">
            Leaderboard
          </Link>{" "}
          / Profile
        </p>
        <h1 className="text-3xl font-bold tracking-tight">{participant.displayName}</h1>
        <p className="text-muted-foreground">
          <a
            href={`https://github.com/${participant.githubUsername}`}
            target="_blank"
            rel="noreferrer"
            className="text-primary underline"
          >
            @{participant.githubUsername}
          </a>{" "}
          ·{" "}
          <a
            href={participant.repositoryUrl}
            target="_blank"
            rel="noreferrer"
            className="underline"
          >
            NeetCode sync repo
          </a>
        </p>
      </div>

      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        <Card>
          <CardHeader className="pb-2">
            <CardTitle className="text-sm font-medium text-muted-foreground">
              Overall rank
            </CardTitle>
          </CardHeader>
          <CardContent className="text-2xl font-bold">
            {standing ? `#${standing.rank}` : "—"}
          </CardContent>
        </Card>
        <Card>
          <CardHeader className="pb-2">
            <CardTitle className="text-sm font-medium text-muted-foreground">
              Total points
            </CardTitle>
          </CardHeader>
          <CardContent className="text-2xl font-bold">
            {standing?.totalPoints ?? 0}
          </CardContent>
        </Card>
        <Card>
          <CardHeader className="pb-2">
            <CardTitle className="text-sm font-medium text-muted-foreground">
              Problems solved
            </CardTitle>
          </CardHeader>
          <CardContent className="text-2xl font-bold">
            {standing?.totalProblems ?? problems.length}
          </CardContent>
        </Card>
        <Card>
          <CardHeader className="pb-2">
            <CardTitle className="text-sm font-medium text-muted-foreground">
              Last sync
            </CardTitle>
          </CardHeader>
          <CardContent className="text-base font-semibold">
            {formatPkt(participant.lastSyncedAt)} PKT
          </CardContent>
        </Card>
      </div>

      <Card>
        <CardHeader>
          <CardTitle>Problem history</CardTitle>
        </CardHeader>
        <CardContent className="overflow-x-auto">
          {problems.length === 0 ? (
            <p className="text-sm text-muted-foreground">
              No tracked problems yet. Sync runs every 30–60 minutes after approval.
            </p>
          ) : (
            <Table>
              <TableHeader>
                <TableRow>
                  <TableHead>Problem</TableHead>
                  <TableHead>Difficulty</TableHead>
                  <TableHead className="text-right">Points</TableHead>
                  <TableHead>First detected</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {problems.map((p) => (
                  <TableRow key={p.id}>
                    <TableCell>
                      <a
                        href={`https://neetcode.io/problems/${p.problemSlug}`}
                        target="_blank"
                        rel="noreferrer"
                        className="font-medium hover:underline"
                      >
                        {p.problemName}
                      </a>
                      <p className="font-mono text-xs text-muted-foreground">
                        {p.repositoryPath}
                      </p>
                    </TableCell>
                    <TableCell>
                      <Badge variant={p.difficulty === "unknown" ? "outline" : "secondary"}>
                        {p.difficulty === "unknown"
                          ? "Unmatched"
                          : p.difficulty.charAt(0).toUpperCase() + p.difficulty.slice(1)}
                      </Badge>
                    </TableCell>
                    <TableCell className="text-right tabular-nums">{p.points}</TableCell>
                    <TableCell className="text-sm">
                      {formatPkt(p.firstDetectedAt)} PKT
                    </TableCell>
                  </TableRow>
                ))}
              </TableBody>
            </Table>
          )}
        </CardContent>
      </Card>
    </div>
  );
}