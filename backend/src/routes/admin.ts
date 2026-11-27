import { Router } from "express";
import rateLimit from "express-rate-limit";
import { z } from "zod";
import { env } from "../env.js";
import { createSession, requireAdmin, safeEqual } from "../lib/auth.js";
import { adminContentRouter } from "./adminContent.js";
import { STATUSES, contactStats, deleteContact, getContact, listContacts, setContactStatus } from "../db/index.js";

export const adminRouter = Router();

// 10 login attempts per 15 minutes per visitor.
const loginLimiter = rateLimit({ windowMs: 15 * 60 * 1000, limit: 10, standardHeaders: "draft-8", legacyHeaders: false });

adminRouter.post("/login", loginLimiter, (req, res) => {
  const password = typeof req.body?.password === "string" ? req.body.password : "";
  if (!password || !safeEqual(password, env.ADMIN_PASSWORD)) {
    return res.status(401).json({ ok: false, error: "wrong_password" });
  }
  res.json({ ok: true, ...createSession() });
});

adminRouter.use(requireAdmin);

adminRouter.get("/me", (_req, res) => res.json({ ok: true }));

adminRouter.use(adminContentRouter);

adminRouter.get("/stats", async (_req, res, next) => {
  try {
    res.json({ ok: true, stats: await contactStats() });
  } catch (err) {
    next(err);
  }
});

const listQuery = z.object({
  take: z.coerce.number().int().min(1).max(500).default(50),
  skip: z.coerce.number().int().min(0).default(0),
  q: z.string().trim().max(100).optional(),
  status: z.enum(STATUSES).optional(),
});

adminRouter.get("/messages", async (req, res, next) => {
  try {
    const parsed = listQuery.safeParse(req.query);
    if (!parsed.success) return res.status(400).json({ ok: false, error: "invalid_query" });
    res.json({ ok: true, ...(await listContacts({ ...parsed.data, q: parsed.data.q || undefined })) });
  } catch (err) {
    next(err);
  }
});

adminRouter.get("/messages/:id", async (req, res, next) => {
  try {
    const item = await getContact(req.params.id);
    if (!item) return res.status(404).json({ ok: false, error: "not_found" });
    res.json({ ok: true, item });
  } catch (err) {
    next(err);
  }
});

adminRouter.patch("/messages/:id", async (req, res, next) => {
  try {
    const parsed = z.object({ status: z.enum(STATUSES) }).safeParse(req.body);
    if (!parsed.success) return res.status(400).json({ ok: false, error: "invalid_status" });
    const ok = await setContactStatus(req.params.id, parsed.data.status);
    res.status(ok ? 200 : 404).json({ ok });
  } catch (err) {
    next(err);
  }
});

adminRouter.delete("/messages/:id", async (req, res, next) => {
  try {
    const ok = await deleteContact(req.params.id);
    res.status(ok ? 200 : 404).json({ ok });
  } catch (err) {
    next(err);
  }
});
