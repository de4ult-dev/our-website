import { revalidatePath, revalidateTag } from "next/cache";
import type { NextRequest } from "next/server";

/** Called by the backend after a change in the admin, so the site shows it right away. */
export async function POST(req: NextRequest) {
  const secret = process.env.REVALIDATE_SECRET;
  if (!secret || req.headers.get("x-revalidate-secret") !== secret) {
    return Response.json({ ok: false }, { status: 401 });
  }
  // Expire the cached content right away, then rebuild every page on its next visit.
  revalidateTag("content", { expire: 0 });
  revalidatePath("/", "layout");
  return Response.json({ ok: true });
}
