import Link from "next/link";
import { buttonVariants } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { cn } from "@/lib/utils";

export default function GuidePage() {
  return (
    <div className="space-y-8">
      <div className="space-y-2">
        <h1 className="text-3xl font-bold tracking-tight">NeetCode GitHub setup</h1>
        <p className="max-w-2xl text-muted-foreground">
          Connect NeetCode to a public GitHub repository so the league can detect
          your accepted solutions automatically—no daily forms or screenshots.
        </p>
      </div>

      <Card>
        <CardHeader>
          <CardTitle>Steps</CardTitle>
        </CardHeader>
        <CardContent className="space-y-4 text-sm leading-relaxed">
          <ol className="list-decimal space-y-3 pl-5">
            <li>
              Sign in at{" "}
              <a
                href="https://neetcode.io"
                className="text-primary underline"
                target="_blank"
                rel="noreferrer"
              >
                neetcode.io
              </a>{" "}
              and open <strong>Profile → GitHub</strong>.
            </li>
            <li>Connect your GitHub account and enable automatic sync.</li>
            <li>
              Prefer <strong>accepted solutions only</strong> if that option is
              available.
            </li>
            <li>
              Make the generated repository <strong>public</strong> on GitHub.
            </li>
            <li>
              Solve a few problems, then confirm files appear under topic folders
              such as{" "}
              <code className="rounded bg-muted px-1 py-0.5 text-xs">
                Data Structures &amp; Algorithms/&lt;problem-id&gt;/submission-0.py
              </code>
              .
            </li>
            <li>
              Copy the repository URL and submit it on the{" "}
              <Link href="/register" className="text-primary underline">
                registration form
              </Link>
              .
            </li>
          </ol>
        </CardContent>
      </Card>

      <Card>
        <CardHeader>
          <CardTitle>Official repository layout</CardTitle>
        </CardHeader>
        <CardContent className="space-y-3 text-sm text-muted-foreground">
          <p>
            NeetCode&apos;s GitHub integration stores each accepted submission as a
            numbered file inside a problem folder (for example{" "}
            <code className="rounded bg-muted px-1 py-0.5 text-xs">
              duplicate-integer
            </code>{" "}
            for Contains Duplicate). The league maps those folder names to the
            NeetCode 150 catalog. Bulk-sync past solutions from NeetCode before or
            after you register—they all count once your repo is linked.
          </p>
          <pre className="overflow-x-auto rounded-lg bg-muted p-4 text-xs text-foreground">
{`<topic-folder>/
  <problem-id>/
    submission-0.py
    submission-1.ts`}
          </pre>
        </CardContent>
      </Card>

      <div className="flex flex-wrap gap-3">
        <Link href="/register" className={cn(buttonVariants())}>
          Register for the league
        </Link>
        <Link href="/" className={cn(buttonVariants({ variant: "outline" }))}>
          View leaderboard
        </Link>
      </div>
    </div>
  );
}