import { createHmac, timingSafeEqual } from "node:crypto";
import { cookies } from "next/headers";

export const ORGANIZER_COOKIE = "league_organizer_session";
const SESSION_MAX_AGE_SEC = 60 * 60 * 24 * 7;

type SessionPayload = { email: string; exp: number };

function signingSecret(): string | null {
  return (
    process.env.ORGANIZER_SESSION_SECRET?.trim() ||
    process.env.SYNC_CRON_SECRET?.trim() ||
    null
  );
}

export function organizerPasswordConfigured(): boolean {
  return Boolean(process.env.ORGANIZER_SECRET?.trim());
}

export function verifyOrganizerPassword(candidate: string): boolean {
  const expected = process.env.ORGANIZER_SECRET?.trim();
  if (!expected) return false;
  const a = Buffer.from(candidate);
  const b = Buffer.from(expected);
  if (a.length !== b.length) return false;
  return timingSafeEqual(a, b);
}

function signPayload(payloadB64: string): string {
  const secret = signingSecret();
  if (!secret) throw new Error("Session signing secret is not configured.");
  return createHmac("sha256", secret).update(payloadB64).digest("base64url");
}

export function createOrganizerSessionToken(email: string): string {
  const normalized = email.trim().toLowerCase();
  const payload: SessionPayload = {
    email: normalized,
    exp: Math.floor(Date.now() / 1000) + SESSION_MAX_AGE_SEC,
  };
  const payloadB64 = Buffer.from(JSON.stringify(payload), "utf8").toString(
    "base64url",
  );
  return `${payloadB64}.${signPayload(payloadB64)}`;
}

export function parseOrganizerSessionToken(
  token: string,
): SessionPayload | null {
  const dot = token.lastIndexOf(".");
  if (dot <= 0) return null;
  const payloadB64 = token.slice(0, dot);
  const sig = token.slice(dot + 1);
  const secret = signingSecret();
  if (!secret) return null;
  const expected = signPayload(payloadB64);
  const a = Buffer.from(sig);
  const b = Buffer.from(expected);
  if (a.length !== b.length || !timingSafeEqual(a, b)) return null;
  try {
    const payload = JSON.parse(
      Buffer.from(payloadB64, "base64url").toString("utf8"),
    ) as SessionPayload;
    if (
      typeof payload.email !== "string" ||
      typeof payload.exp !== "number" ||
      payload.exp < Math.floor(Date.now() / 1000)
    ) {
      return null;
    }
    return payload;
  } catch {
    return null;
  }
}

export async function getOrganizerSessionEmail(): Promise<string | null> {
  const jar = await cookies();
  const token = jar.get(ORGANIZER_COOKIE)?.value;
  if (!token) return null;
  return parseOrganizerSessionToken(token)?.email ?? null;
}

export async function setOrganizerSessionCookie(token: string): Promise<void> {
  const jar = await cookies();
  jar.set(ORGANIZER_COOKIE, token, {
    httpOnly: true,
    secure: process.env.NODE_ENV === "production",
    sameSite: "lax",
    path: "/",
    maxAge: SESSION_MAX_AGE_SEC,
  });
}

export async function clearOrganizerSessionCookie(): Promise<void> {
  const jar = await cookies();
  jar.delete(ORGANIZER_COOKIE);
}