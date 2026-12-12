"use client";

import { useSearchParams } from "next/navigation";
import { signInWithGoogle } from "@/app/admin/actions";
import { GoogleSignInButton } from "@/components/google-sign-in-button";
import { Alert, AlertDescription } from "@/components/ui/alert";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";

export function OrganizerLogin({
  googleConfigured,
}: {
  googleConfigured: boolean;
}) {
  const searchParams = useSearchParams();
  const error = searchParams.get("error");
  const errorMessage =
    error === "AccessDenied"
      ? "This Google account is not authorized for organizer access."
      : error === "Configuration"
        ? "Sign-in is temporarily unavailable. Please try again later or contact the club team."
        : error
          ? "We could not complete sign-in. Please try again."
          : null;

  return (
    <div className="flex justify-center py-8">
      <Card className="w-full max-w-md border-border/80 shadow-md">
        <CardHeader className="text-center">
          <CardTitle className="text-xl">Organizer access</CardTitle>
          <CardDescription>
            For Microsoft Club leads managing registrations and sync.
          </CardDescription>
        </CardHeader>
        <CardContent className="space-y-4">
          {errorMessage && (
            <Alert variant="destructive">
              <AlertDescription>
                {errorMessage}
                {error === "AccessDenied" &&
                  " Ask an existing club lead to grant you access."}
              </AlertDescription>
            </Alert>
          )}
          {!googleConfigured ? (
            <p className="text-center text-sm text-muted-foreground">
              Sign-in is not available right now. Contact the team running this
              site.
            </p>
          ) : (
            <form action={signInWithGoogle}>
              <GoogleSignInButton />
            </form>
          )}
        </CardContent>
      </Card>
    </div>
  );
}