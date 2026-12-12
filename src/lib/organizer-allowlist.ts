/** Emails allowed to use /admin (any domain). */
export function organizerEmailAllowlist(): Set<string> {
  const raw = process.env.ORGANIZER_EMAILS ?? "";
  return new Set(
    raw
      .split(",")
      .map((e) => e.trim().toLowerCase())
      .filter(Boolean),
  );
}