export const API = (process.env.NEXT_PUBLIC_API_URL || "http://localhost:4000").replace(/\/$/, "");

/** Calls /api/admin/<path> with the login token. Throws ApiError on failure. */
export type Call = (path: string, init?: RequestInit) => Promise<any>; // eslint-disable-line @typescript-eslint/no-explicit-any

export class ApiError extends Error {
  constructor(public status: number, public body: { error?: string; message?: string; issues?: { path: string; message: string }[] }) {
    super(body?.message || body?.error || `Request failed (${status})`);
  }
}

/** Human-readable text for a failed save. */
export function explain(err: unknown): string {
  if (err instanceof ApiError) {
    if (err.body.error === "slug_taken") return "Another project already uses this web address (slug). Pick a different one.";
    if (err.body.issues?.length) return "Please fix: " + err.body.issues.map((i) => `${i.path || "form"} — ${i.message}`).join("; ");
    return err.message;
  }
  return err instanceof Error ? err.message : "Something went wrong";
}

export type L10n = { en: string; ar: string };
export const emptyL = (): L10n => ({ en: "", ar: "" });
