"use client";

import { useState } from "react";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";

export function OrganizerLogin({
  loginConfigured,
}: {
  loginConfigured: boolean;
}) {
  const [email, setEmail] = useState("");
  const [secret, setSecret] = useState("");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  async function onSubmit(e: React.FormEvent) {
    e.preventDefault();
    setLoading(true);
    setError("");
    const res = await fetch("/api/admin/login", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ email, secret }),
    });
    const data = (await res.json()) as { error?: string };
    setLoading(false);
    if (!res.ok) {
      setError(data.error ?? "Login failed.");
      return;
    }
    window.location.reload();
  }

  return (
    <Card className="max-w-md">
      <CardHeader>
        <CardTitle>Organizer sign-in</CardTitle>
      </CardHeader>
      <CardContent className="space-y-4 text-sm text-muted-foreground">
        {!loginConfigured ? (
          <p>
            The server has no <code>ORGANIZER_SECRET</code> yet. On Vercel, add
            that variable, then sign in with your{" "}
            <code>@giki.edu.pk</code> email listed in{" "}
            <code>ORGANIZER_EMAILS</code>.
          </p>
        ) : (
          <>
            <p>
              Use your <code>@giki.edu.pk</code> email (must appear in{" "}
              <code>ORGANIZER_EMAILS</code>) and the club organizer password.
            </p>
            <form onSubmit={onSubmit} className="space-y-3">
              <div className="space-y-1">
                <Label htmlFor="organizer-email">Email</Label>
                <Input
                  id="organizer-email"
                  type="email"
                  autoComplete="username"
                  required
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                />
              </div>
              <div className="space-y-1">
                <Label htmlFor="organizer-secret">Organizer password</Label>
                <Input
                  id="organizer-secret"
                  type="password"
                  autoComplete="current-password"
                  required
                  value={secret}
                  onChange={(e) => setSecret(e.target.value)}
                />
              </div>
              {error && <p className="text-destructive">{error}</p>}
              <Button type="submit" disabled={loading} className="w-full">
                {loading ? "Signing in…" : "Sign in"}
              </Button>
            </form>
          </>
        )}
      </CardContent>
    </Card>
  );
}