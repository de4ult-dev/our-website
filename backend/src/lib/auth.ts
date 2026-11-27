import { createHash, createHmac, timingSafeEqual } from "node:crypto";
import type { NextFunction, Request, Response } from "express";
import { env } from "../env.js";

const SESSION_HOURS = 12;

const b64 = (s: string | Buffer) => Buffer.from(s).toString("base64url");
const sign = (data: string) => createHmac("sha256", env.ADMIN_TOKEN).update(data).digest("base64url");

/** Compares two strings in constant time. */
export function safeEqual(a: string, b: string): boolean {
  const ha = createHash("sha256").update(a).digest();
  const hb = createHash("sha256").update(b).digest();
  return timingSafeEqual(ha, hb);
}

/** A signed login token that expires after SESSION_HOURS. */
export function createSession(): { token: string; expiresAt: string } {
  const exp = Date.now() + SESSION_HOURS * 3600 * 1000;
  const payload = b64(JSON.stringify({ sub: "admin", exp }));
  return { token: `${payload}.${sign(payload)}`, expiresAt: new Date(exp).toISOString() };
}

export function verifySession(token: string): boolean {
  const [payload, sig] = token.split(".");
  if (!payload || !sig || !safeEqual(sig, sign(payload))) return false;
  try {
    const { exp } = JSON.parse(Buffer.from(payload, "base64url").toString());
    return typeof exp === "number" && exp > Date.now();
  } catch {
    return false;
  }
}

/** Allows a dashboard login token, or ADMIN_TOKEN itself (for scripts). */
export function requireAdmin(req: Request, res: Response, next: NextFunction) {
  const token = req.get("authorization")?.replace(/^Bearer\s+/i, "") ?? "";
  if (token && (safeEqual(token, env.ADMIN_TOKEN) || verifySession(token))) return next();
  res.status(401).json({ ok: false, error: "unauthorized" });
}
