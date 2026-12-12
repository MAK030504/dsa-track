import Link from "next/link";
import { Badge } from "@/components/ui/badge";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import type { LeaderboardEntry } from "@/lib/types";

export function LeaderboardTable({
  entries,
  mode,
}: {
  entries: LeaderboardEntry[];
  mode: "overall" | "weekly" | "problems";
}) {
  const scoreFor = (e: LeaderboardEntry) =>
    mode === "weekly"
      ? e.weeklyPoints
      : mode === "problems"
        ? e.totalProblems
        : e.totalPoints;

  const scoreLabel =
    mode === "weekly"
      ? "Weekly pts"
      : mode === "problems"
        ? "Problems"
        : "Total pts";

  if (entries.length === 0) {
    return (
      <p className="rounded-lg border border-dashed p-8 text-center text-sm text-muted-foreground">
        No approved participants yet. Share the registration link to get started.
      </p>
    );
  }

  return (
    <div className="overflow-x-auto rounded-xl border border-border/80 bg-card shadow-sm">
      <Table>
        <TableHeader>
          <TableRow>
            <TableHead className="w-14">Rank</TableHead>
            <TableHead>Participant</TableHead>
            <TableHead className="text-right">{scoreLabel}</TableHead>
            <TableHead className="hidden text-right sm:table-cell">E / M / H</TableHead>
            <TableHead className="hidden text-right md:table-cell">GitHub</TableHead>
          </TableRow>
        </TableHeader>
        <TableBody>
          {entries.map((entry) => (
            <TableRow key={entry.participantId}>
              <TableCell className="font-mono text-sm">#{entry.rank}</TableCell>
              <TableCell>
                <Link
                  href={`/participants/${entry.participantId}`}
                  className="font-medium hover:underline"
                >
                  {entry.displayName}
                </Link>
                {entry.unknownCount > 0 && (
                  <Badge variant="outline" className="ml-2 text-xs">
                    {entry.unknownCount} unmatched
                  </Badge>
                )}
              </TableCell>
              <TableCell className="text-right font-semibold tabular-nums">
                {scoreFor(entry)}
              </TableCell>
              <TableCell className="hidden text-right text-sm tabular-nums text-muted-foreground sm:table-cell">
                {entry.easyCount} / {entry.mediumCount} / {entry.hardCount}
              </TableCell>
              <TableCell className="hidden text-right md:table-cell">
                <a
                  href={`https://github.com/${entry.githubUsername}`}
                  target="_blank"
                  rel="noreferrer"
                  className="text-sm text-primary hover:underline"
                >
                  @{entry.githubUsername}
                </a>
              </TableCell>
            </TableRow>
          ))}
        </TableBody>
      </Table>
    </div>
  );
}