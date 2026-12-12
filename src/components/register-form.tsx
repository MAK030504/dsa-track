"use client";

import { useState } from "react";
import Link from "next/link";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";

export function RegisterForm() {
  const [status, setStatus] = useState<"idle" | "loading" | "success" | "error">(
    "idle",
  );
  const [message, setMessage] = useState("");
  const [experienceLevel, setExperienceLevel] = useState("beginner");

  async function onSubmit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    setStatus("loading");
    setMessage("");
    const form = new FormData(e.currentTarget);
    const body = {
      fullName: String(form.get("fullName") ?? ""),
      displayName: String(form.get("displayName") ?? ""),
      email: String(form.get("email") ?? ""),
      phone: String(form.get("phone") ?? ""),
      githubUsername: String(form.get("githubUsername") ?? ""),
      repositoryUrl: String(form.get("repositoryUrl") ?? ""),
      experienceLevel,
    };

    const formEl = e.currentTarget;

    try {
      const res = await fetch("/api/register", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(body),
      });

      let data: { message?: string; error?: string } = {};
      const text = await res.text();
      if (text) {
        try {
          data = JSON.parse(text) as { message?: string; error?: string };
        } catch {
          setStatus("error");
          setMessage(
            "We got an unexpected response from the server. If you already clicked submit, do not try again—your email may already be registered.",
          );
          return;
        }
      }

      if (!res.ok) {
        setStatus("error");
        setMessage(data.error ?? "Registration failed.");
        return;
      }

      setStatus("success");
      setMessage(
        data.message ??
          "Registration submitted. You will appear after organizer approval.",
      );
      formEl.reset();
    } catch {
      setStatus("error");
      setMessage(
        "We lost connection before the page got a confirmation. Your signup may still have gone through—do not submit again with the same email. Wait for organizer approval or contact the club if unsure.",
      );
    }
  }

  return (
    <form className="space-y-4" onSubmit={onSubmit}>
      <div className="space-y-2">
        <Label htmlFor="fullName">Full name</Label>
        <Input id="fullName" name="fullName" required />
      </div>
      <div className="space-y-2">
        <Label htmlFor="displayName">Display name on leaderboard</Label>
        <Input id="displayName" name="displayName" required />
      </div>
      <div className="space-y-2">
        <Label htmlFor="email">Email</Label>
        <Input id="email" name="email" type="email" required placeholder="you@example.com" />
      </div>
      <div className="space-y-2">
        <Label htmlFor="phone">WhatsApp number</Label>
        <Input
          id="phone"
          name="phone"
          type="tel"
          required
          autoComplete="tel"
          placeholder="+92 300 1234567 or 0300 1234567"
        />
        <p className="text-xs text-muted-foreground">
          We use this to add you to the league WhatsApp group after approval.
        </p>
      </div>
      <div className="space-y-2">
        <Label htmlFor="githubUsername">GitHub username</Label>
        <Input id="githubUsername" name="githubUsername" required />
      </div>
      <div className="space-y-2">
        <Label htmlFor="repositoryUrl">Public NeetCode-sync repo URL</Label>
        <Input
          id="repositoryUrl"
          name="repositoryUrl"
          type="url"
          required
          placeholder="https://github.com/you/neetcode-submissions"
        />
      </div>
      <div className="space-y-2">
        <Label>Experience level</Label>
        <Select
          value={experienceLevel}
          onValueChange={(v) => v && setExperienceLevel(v)}
        >
          <SelectTrigger>
            <SelectValue />
          </SelectTrigger>
          <SelectContent>
            <SelectItem value="beginner">Beginner</SelectItem>
            <SelectItem value="intermediate">Intermediate</SelectItem>
            <SelectItem value="advanced">Advanced</SelectItem>
          </SelectContent>
        </Select>
      </div>
      <Button type="submit" disabled={status === "loading"} className="w-full">
        {status === "loading" ? "Submitting…" : "Submit registration"}
      </Button>
      {message && (
        <p
          className={`text-sm ${status === "error" ? "text-destructive" : "text-emerald-600"}`}
        >
          {message}
        </p>
      )}
      <p className="text-xs text-muted-foreground">
        New to NeetCode sync? Follow the{" "}
        <Link href="/guide" className="underline">
          setup guide
        </Link>{" "}
        first.
      </p>
    </form>
  );
}