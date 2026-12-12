import { z } from "zod";
import { verifyPublicRepository } from "@/lib/github";
import { assertSameOriginMutation } from "@/lib/request-guard";
import {
  createParticipant,
  ensureProblemsCatalog,
  getParticipantByEmail,
} from "@/lib/store";

const schema = z.object({
  fullName: z.string().min(2).max(120),
  displayName: z.string().min(1).max(80),
  email: z.string().email().max(200),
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
  if (!data.email.toLowerCase().endsWith("@giki.edu.pk")) {
    return Response.json(
      { error: "Please register with your @giki.edu.pk email address." },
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

  await ensureProblemsCatalog();

  const existing = await getParticipantByEmail(data.email);
  if (existing) {
    return Response.json(
      { error: "This email is already registered." },
      { status: 409 },
    );
  }

  await createParticipant({
    fullName: data.fullName,
    displayName: data.displayName,
    email: data.email.toLowerCase(),
    githubUsername: data.githubUsername,
    repositoryUrl: data.repositoryUrl,
    experienceLevel: data.experienceLevel,
    registrationStatus: "pending",
  });

  return Response.json({
    message:
      "Registration received. A club organizer will approve your entry before it appears on the leaderboard.",
  });
}