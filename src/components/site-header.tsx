import Image from "next/image";
import Link from "next/link";
import { buttonVariants } from "@/components/ui/button";
import { cn } from "@/lib/utils";

export function SiteHeader() {
  return (
    <header className="sticky top-0 z-50 border-b border-border/80 bg-background/90 backdrop-blur-md">
      <div className="mx-auto flex max-w-6xl items-center justify-between gap-4 px-4 py-3">
        <Link href="/" className="flex min-w-0 items-center gap-3">
          <Image
            src="/club-icon.png"
            alt="Microsoft Club GIKI"
            width={40}
            height={40}
            className="h-10 w-10 rounded-lg border border-border/60 bg-white object-contain p-0.5 shadow-sm"
            priority
          />
          <HeaderText />
        </Link>
        <nav className="flex flex-wrap items-center justify-end gap-1 sm:gap-2">
          <Link href="/" className={cn(buttonVariants({ variant: "ghost", size: "sm" }))}>
            Leaderboard
          </Link>
          <Link href="/guide" className={cn(buttonVariants({ variant: "ghost", size: "sm" }))}>
            Setup guide
          </Link>
          <Link
            href="/register"
            className={cn(buttonVariants({ variant: "default", size: "sm" }))}
          >
            Register
          </Link>
          <Link
            href="/admin"
            className={cn(
              buttonVariants({ variant: "ghost", size: "sm" }),
              "text-muted-foreground",
            )}
          >
            Organizer
          </Link>
        </nav>
      </div>
    </header>
  );
}

function HeaderText() {
  return (
    <div className="min-w-0 leading-tight">
      <p className="truncate text-xs font-medium text-muted-foreground">
        Microsoft Club GIKI
      </p>
      <p className="truncate text-base font-semibold tracking-tight text-foreground sm:text-lg">
        DSA Practice League
      </p>
    </div>
  );
}