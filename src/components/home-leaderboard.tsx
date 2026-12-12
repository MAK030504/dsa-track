import { connection } from "next/server";
import { LeaderboardTable } from "@/components/leaderboard-table";
import { SampleDataBanner } from "@/components/sample-data-banner";
import { Card, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { buildLeaderboard, getGlobalSync, usingSampleData } from "@/lib/store";
import { formatPkt } from "@/lib/timezone";

export async function HomeLeaderboard() {
  await connection();
  const [overall, weekly, problems, syncMeta] = await Promise.all([
    buildLeaderboard("overall"),
    buildLeaderboard("weekly"),
    buildLeaderboard("problems"),
    getGlobalSync(),
  ]);

  return (
    <>
      <SampleDataBanner show={usingSampleData()} />
      <Card className="border-border/80 shadow-sm">
        <CardHeader className="pb-3">
          <CardTitle className="text-base font-medium">Sync status</CardTitle>
          <CardDescription>
            Last successful league sync:{" "}
            <span className="font-medium text-foreground">
              {formatPkt(syncMeta.lastGlobalSyncAt)}
            </span>{" "}
            PKT
            {syncMeta.lastGlobalSyncStatus
              ? ` · ${syncMeta.lastGlobalSyncStatus}`
              : ""}
          </CardDescription>
        </CardHeader>
      </Card>
      <Tabs defaultValue="overall" className="space-y-4">
        <TabsList className="bg-muted/80">
          <TabsTrigger value="overall">Overall</TabsTrigger>
          <TabsTrigger value="weekly">This week</TabsTrigger>
          <TabsTrigger value="problems">By problems solved</TabsTrigger>
        </TabsList>
        <TabsContent value="overall">
          <LeaderboardTable entries={overall} mode="overall" />
        </TabsContent>
        <TabsContent value="weekly">
          <LeaderboardTable entries={weekly} mode="weekly" />
        </TabsContent>
        <TabsContent value="problems">
          <LeaderboardTable entries={problems} mode="problems" />
        </TabsContent>
      </Tabs>
    </>
  );
}