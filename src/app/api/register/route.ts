import { after } from "next/server";
import { z } from "zod";
import { verifyPublicRepository } from "@/lib/github";
import { normalizePhoneNumber } from "@/lib/phone";
import { assertSameOriginMutation } from "@/lib/request-guard";
import { notifyOrganizersNewRegistration } from "@/lib/registration-notify";
import { createParticipant, getParticipantByEmail } from "@/lib/store";

const schema = z.object({
  fullName: z.string().min(2).max(120),
  displayName: z.string().min(1).max(80),
  email: z.string().email().max(200),
  phone: z
    .string()
    .min(10, "Enter a valid phone number (include country code or 03xx for Pakistan).")
    .max(25),
  githubUsername: z
    .string()
    .regex(/^[a-zA-Z0-9](?:[a-zA-Z0-9-]{0,37}[a-zA-Z0-9])?$/)
    .max(39),
  repositoryUrl: z.string().url().max(500),
  experienceLevel: z.enum(["beginner", "intermediate", "advanced"]),
});

export async function POST(request: Request) {
  const blocked = await assertSameOriginMutation();
  if (blocked) return blocked;

  let body: unknown;
  try {
    body = await request.json();
  } catch {
    return Response.json({ error: "Invalid JSON body." }, { status: 400 });
  }

  const parsed = schema.safeParse(body);
  if (!parsed.success) {
    return Response.json(
      { error: parsed.error.issues[0]?.message ?? "Invalid input." },
      { status: 400 },
    );
  }

  const data = parsed.data;
  const phone = normalizePhoneNumber(data.phone);
  if (!phone) {
    return Response.json(
      {
        error:
          "Enter a valid WhatsApp number (e.g. +92 300 1234567 or 0300 1234567).",
      },
      { status: 400 },
    );
  }

  if (
    !data.repositoryUrl
      .toLowerCase()
      .includes(`github.com/${data.githubUsername.toLowerCase()}`)
  ) {
    return Response.json(
      {
        error:
          "Repository URL must belong to the GitHub username you entered.",
      },
      { status: 400 },
    );
  }

  const repoCheck = await verifyPublicRepository(data.repositoryUrl);
  if (!repoCheck.ok) {
    return Response.json(
      { error: repoCheck.error ?? "Repository validation failed." },
      { status: 400 },
    );
  }

  const existing = await getParticipantByEmail(data.email);
  if (existing) {
    return Response.json(
      {
        error:
          "This email is already registered. If your first attempt showed an error, you are still on the list—wait for organizer approval.",
      },
      { status: 409 },
    );
  }

  const participant = await createParticipant({
    fullName: data.fullName,
    displayName: data.displayName,
    email: data.email.toLowerCase(),
    phone,
    githubUsername: data.githubUsername,
    repositoryUrl: data.repositoryUrl,
    experienceLevel: data.experienceLevel,
    registrationStatus: "pending",
  });

  after(() => {
    void notifyOrganizersNewRegistration(participant).catch((err) => {
      console.error("registration notification failed", err);
    });
  });

  return Response.json({
    message:
      "Registration received. A club organizer will approve your entry before it appears on the leaderboard. We'll use your number to add you to the league WhatsApp group.",
  });
}