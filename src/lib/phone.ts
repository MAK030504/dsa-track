/** Normalize user input to E.164-ish +digits for storage and wa.me links. */
export function normalizePhoneNumber(input: string): string | null {
  let raw = input.trim().replace(/[\s\-().]/g, "");
  if (!raw) return null;

  if (raw.startsWith("00")) {
    raw = `+${raw.slice(2)}`;
  } else if (raw.startsWith("0") && raw.length === 11 && /^\d+$/.test(raw)) {
    raw = `+92${raw.slice(1)}`;
  } else if (!raw.startsWith("+") && /^\d{10,15}$/.test(raw)) {
    raw = `+${raw}`;
  }

  if (!raw.startsWith("+")) return null;

  const digits = raw.slice(1);
  if (!/^\d{10,15}$/.test(digits)) return null;

  return `+${digits}`;
}

export function whatsAppUrl(phoneE164: string): string | null {
  const normalized = normalizePhoneNumber(phoneE164);
  if (!normalized) return null;
  return `https://wa.me/${normalized.slice(1)}`;
}