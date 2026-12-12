"use client";

import { useSearchParams } from "next/navigation";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Alert, AlertDescription } from "@/components/ui/alert";

export function OrganizerLogin({
  googleConfigured,
}: {
  googleConfigured: boolean;
}) {
  const searchParams = useSearchParams();
  const error = searchParams.get("error");

  return (
    <Card className="max-w-md">
      <CardHeader>
        <CardTitle>Organizer sign-in</CardTitle>
      </CardHeader>
      <CardContent className="space-y-4 text-sm text-muted-foreground">
        {error === "AccessDenied" && (
          <Alert variant="destructive">
            <AlertDescription>
              Your Google account is not on the organizer list. Ask a club lead to
              add your email to <code>ORGANIZER_EMAILS</code> on the server.
            </AlertDescription>
          </Alert>
        )}
        {!googleConfigured ? (
          <p>
            Google sign-in is not configured yet. Set <code>AUTH_GOOGLE_ID</code>,{" "}
            <code>AUTH_GOOGLE_SECRET</code>, and <code>AUTH_SECRET</code> in the
            environment (see <code>docs/phase4-organizer-auth.md</code>).
          </p>
        ) : (
          <>
            <p>
              Sign in with Google using an email listed in{" "}
              <code>ORGANIZER_EMAILS</code> (any domain).
            </p>
            <Button
              type="button"
              className="w-full"
              onClick={() => {
                window.location.href =
                  "/api/auth/signin/google?callbackUrl=/admin";
              }}
            >
              Continue with Google
            </Button>
          </>
        )}
      </CardContent>
    </Card>
  );
}