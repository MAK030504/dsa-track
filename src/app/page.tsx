import { Suspense } from "react";
import { HomeLeaderboard } from "@/components/home-leaderboard";

function LeaderboardFallback() {
  return (
    <p className="text-sm text-muted-foreground">Loading leaderboard…</p>
  );
}

export default function HomePage() {
  return (
    <div className="space-y-6">
      <div className="space-y-2">
        <h1 className="text-3xl font-bold tracking-tight">Practice leaderboard</h1>
        <p className="max-w-2xl text-muted-foreground">
          Rankings refresh after each repository sync. Points: Easy 1 · Medium 3 ·
          Hard 5. Weekly scores use Pakistan Standard Time (PKT).
        </p>
      </div>
      <Suspense fallback={<LeaderboardFallback />}>
        <HomeLeaderboard />
      </Suspense>
    </div>
  );
}