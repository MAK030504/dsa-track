import { headers } from "next/headers";

/** Refuse cross-site state-changing requests (published-app safe default). */
export async function assertSameOriginMutation(): Promise<Response | null> {
  const h = await headers();
  const site = h.get("sec-fetch-site");
  if (site && site !== "same-origin" && site !== "none") {
    return new Response(JSON.stringify({ error: "Forbidden" }), {
      status: 403,
      headers: { "Content-Type": "application/json" },
    });
  }
  if (!site) {
    const origin = h.get("origin");
    if (origin === "null" || (origin !== null && origin === "")) {
      return new Response(JSON.stringify({ error: "Forbidden" }), {
        status: 403,
        headers: { "Content-Type": "application/json" },
      });
    }
  }
  return null;
}