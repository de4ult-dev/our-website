import { env } from "../env.js";

/** Asks the website to rebuild its pages so admin changes show up right away. Never throws. */
export async function revalidateSite(): Promise<void> {
  if (!env.FRONTEND_URL || !env.REVALIDATE_SECRET) return;
  try {
    const res = await fetch(`${env.FRONTEND_URL.replace(/\/$/, "")}/api/revalidate`, {
      method: "POST",
      headers: { "x-revalidate-secret": env.REVALIDATE_SECRET },
      signal: AbortSignal.timeout(5000),
    });
    if (!res.ok) console.warn(`Site refresh failed: ${res.status}`);
  } catch (err) {
    console.warn("Site refresh failed:", err instanceof Error ? err.message : err);
  }
}
