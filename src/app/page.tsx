import Link from "next/link";
import { Suspense } from "react";
import { HomeLeaderboard } from "@/components/home-leaderboard";
import { buttonVariants } from "@/components/ui/button";
import { cn } from "@/lib/utils";

function LeaderboardFallback() {
  return (
    <p className="text-sm text-muted-foreground">Loading leaderboard…</p>
  );
}

export default function HomePage() {
  return (
    <div className="space-y-10">
      <section className="relative overflow-hidden rounded-2xl border border-border/70 bg-card/80 p-6 shadow-sm backdrop-blur sm:p-8">
        <div className="relative z-10 max-w-2xl space-y-4">
          <p className="text-xs font-semibold uppercase tracking-widest text-primary">
            December practice · PKT weekly boards
          </p>
          <h1 className="text-3xl font-bold tracking-tight sm:text-4xl">
            DSA Practice League
          </h1>
          <p className="text-base leading-relaxed text-muted-foreground">
            Practise on NeetCode. Sync to GitHub. Climb the club leaderboard—no
            daily forms. Points: Easy 1 · Medium 3 · Hard 5.
          </p>
          <div className="flex flex-wrap gap-3 pt-1">
            <Link href="/register" className={cn(buttonVariants({ size: "default" }))}>
              Join the league
            </Link>
            <Link
              href="/guide"
              className={cn(buttonVariants({ variant: "outline", size: "default" }))}
            >
              NeetCode setup
            </Link>
          </div>
        </div>
        <div
          className="pointer-events-none absolute -right-8 -top-12 h-40 w-40 rounded-full bg-primary/15 blur-3xl"
          aria-hidden
        />
      </section>

      <section className="space-y-4">
        <h2 className="text-lg font-semibold tracking-tight">Leaderboard</h2>
        <Suspense fallback={<LeaderboardFallback />}>
          <HomeLeaderboard />
        </Suspense>
      </section>
    </div>
  );
}