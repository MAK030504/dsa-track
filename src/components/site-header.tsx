import Link from "next/link";
import { buttonVariants } from "@/components/ui/button";
import { cn } from "@/lib/utils";

export function SiteHeader() {
  return (
    <header className="border-b bg-background/80 backdrop-blur">
      <div className="mx-auto flex max-w-6xl items-center justify-between gap-4 px-4 py-4">
        <Link href="/" className="space-y-0.5">
          <p className="text-xs font-medium uppercase tracking-wide text-muted-foreground">
            Microsoft Club GIKI
          </p>
          <p className="text-lg font-semibold tracking-tight">DSA Practice League</p>
        </Link>
        <nav className="flex flex-wrap items-center gap-2">
          <Link href="/" className={cn(buttonVariants({ variant: "ghost", size: "sm" }))}>
            Leaderboard
          </Link>
          <Link href="/guide" className={cn(buttonVariants({ variant: "ghost", size: "sm" }))}>
            Setup guide
          </Link>
          <Link
            href="/register"
            className={cn(buttonVariants({ variant: "outline", size: "sm" }))}
          >
            Register
          </Link>
          <Link
            href="/admin"
            className={cn(buttonVariants({ variant: "secondary", size: "sm" }))}
          >
            Organizer
          </Link>
        </nav>
      </div>
    </header>
  );
}