import { organizerEmailAllowlist } from "@/lib/organizer-allowlist";
import { whatsAppUrl } from "@/lib/phone";
import type { ParticipantRow } from "@/lib/types";

function siteBaseUrl(): string {
  if (process.env.AUTH_URL) return process.env.AUTH_URL.replace(/\/$/, "");
  if (process.env.VERCEL_URL) {
    return `https://${process.env.VERCEL_URL.replace(/\/$/, "")}`;
  }
  return "https://dsa.mlsaclubgiki.tech";
}

function organizerRecipients(): string[] {
  return [...organizerEmailAllowlist()];
}

export async function notifyOrganizersNewRegistration(
  participant: ParticipantRow,
): Promise<void> {
  const adminUrl = `${siteBaseUrl()}/admin`;
  const wa = whatsAppUrl(participant.phone);

  await Promise.allSettled([
    notifyDiscord(participant, adminUrl, wa),
    notifyResendEmail(participant, adminUrl, wa),
    notifyGenericWebhook(participant, adminUrl, wa),
  ]);
}

async function notifyDiscord(
  p: ParticipantRow,
  adminUrl: string,
  wa: string | null,
) {
  const webhook =
    process.env.REGISTRATION_DISCORD_WEBHOOK_URL?.trim() ||
    process.env.DISCORD_WEBHOOK_URL?.trim();
  if (!webhook) return;

  const res = await fetch(webhook, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({
      content: "📋 **New DSA Practice League registration** (pending approval)",
      embeds: [
        {
          title: p.displayName,
          url: adminUrl,
          color: 0x2563eb,
          fields: [
            { name: "Full name", value: p.fullName, inline: true },
            { name: "Email", value: p.email, inline: true },
            {
              name: "WhatsApp",
              value: wa ? `[${p.phone}](${wa})` : p.phone || "—",
              inline: true,
            },
            { name: "GitHub", value: `@${p.githubUsername}`, inline: true },
            { name: "Level", value: p.experienceLevel, inline: true },
            {
              name: "Repository",
              value: p.repositoryUrl.slice(0, 256),
            },
          ],
          footer: { text: "Approve or reject in /admin" },
          timestamp: new Date().toISOString(),
        },
      ],
    }),
  });

  if (!res.ok) {
    throw new Error(`Discord webhook failed (${res.status})`);
  }
}

async function notifyResendEmail(
  p: ParticipantRow,
  adminUrl: string,
  wa: string | null,
) {
  const apiKey = process.env.RESEND_API_KEY?.trim();
  if (!apiKey) return;

  const to = organizerRecipients();
  if (to.length === 0) return;

  const from =
    process.env.REGISTRATION_NOTIFY_FROM?.trim() ||
    "DSA Practice League <onboarding@resend.dev>";

  const html = `
    <h2>New league registration (pending)</h2>
    <p><strong>${escapeHtml(p.displayName)}</strong> — ${escapeHtml(p.fullName)}</p>
    <ul>
      <li>Email: ${escapeHtml(p.email)}</li>
      <li>WhatsApp: ${wa ? `<a href="${escapeHtml(wa)}">${escapeHtml(p.phone)}</a>` : escapeHtml(p.phone)}</li>
      <li>GitHub: ${escapeHtml(p.githubUsername)}</li>
      <li>Level: ${escapeHtml(p.experienceLevel)}</li>
      <li>Repo: <a href="${escapeHtml(p.repositoryUrl)}">${escapeHtml(p.repositoryUrl)}</a></li>
    </ul>
    <p><a href="${escapeHtml(adminUrl)}">Open admin to approve or reject</a></p>
  `.trim();

  const res = await fetch("https://api.resend.com/emails", {
    method: "POST",
    headers: {
      Authorization: `Bearer ${apiKey}`,
      "Content-Type": "application/json",
    },
    body: JSON.stringify({
      from,
      to,
      subject: `New DSA League registration: ${p.displayName}`,
      html,
    }),
  });

  if (!res.ok) {
    const detail = await res.text().catch(() => "");
    throw new Error(`Resend failed (${res.status}): ${detail.slice(0, 200)}`);
  }
}

async function notifyGenericWebhook(
  p: ParticipantRow,
  adminUrl: string,
  wa: string | null,
) {
  const url = process.env.REGISTRATION_NOTIFY_WEBHOOK_URL?.trim();
  if (!url) return;

  const res = await fetch(url, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({
      event: "registration.created",
      participant: {
        id: p.id,
        fullName: p.fullName,
        displayName: p.displayName,
        email: p.email,
        phone: p.phone,
        whatsAppUrl: wa,
        githubUsername: p.githubUsername,
        repositoryUrl: p.repositoryUrl,
        experienceLevel: p.experienceLevel,
        registrationStatus: p.registrationStatus,
        createdAt: p.createdAt,
      },
      adminUrl,
    }),
  });

  if (!res.ok) {
    throw new Error(`Registration webhook failed (${res.status})`);
  }
}

function escapeHtml(s: string): string {
  return s
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;");
}