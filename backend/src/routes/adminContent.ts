import express, { Router } from "express";
import { z } from "zod";
import { contactSchema, projectSchema, teamSchema } from "../content/schemas.js";
import * as store from "../content/store.js";
import { revalidateSite } from "../lib/revalidate.js";
import { MAX_UPLOAD, saveImage } from "../lib/uploads.js";

// Mounted under /api/admin, after the login check.
export const adminContentRouter = Router();

const issues = (e: z.ZodError) => e.issues.map((i) => ({ path: i.path.join("."), message: i.message }));
const idsSchema = z.object({ ids: z.array(z.string().regex(/^\d+$/)).max(500) });

// ---------- projects ----------
adminContentRouter.get("/projects", async (_req, res, next) => {
  try {
    res.json({ ok: true, items: await store.listProjects(false) });
  } catch (err) {
    next(err);
  }
});

adminContentRouter.post("/projects", async (req, res, next) => {
  try {
    const parsed = projectSchema.safeParse(req.body);
    if (!parsed.success) return res.status(400).json({ ok: false, error: "invalid_input", issues: issues(parsed.error) });
    if (await store.slugTaken(parsed.data.slug)) return res.status(409).json({ ok: false, error: "slug_taken" });
    const item = await store.createProject(parsed.data);
    await revalidateSite();
    res.status(201).json({ ok: true, item });
  } catch (err) {
    next(err);
  }
});

adminContentRouter.put("/projects/:id", async (req, res, next) => {
  try {
    const parsed = projectSchema.safeParse(req.body);
    if (!parsed.success) return res.status(400).json({ ok: false, error: "invalid_input", issues: issues(parsed.error) });
    if (await store.slugTaken(parsed.data.slug, req.params.id)) return res.status(409).json({ ok: false, error: "slug_taken" });
    const item = await store.updateProject(req.params.id, parsed.data);
    if (!item) return res.status(404).json({ ok: false, error: "not_found" });
    await revalidateSite();
    res.json({ ok: true, item });
  } catch (err) {
    next(err);
  }
});

adminContentRouter.delete("/projects/:id", async (req, res, next) => {
  try {
    const ok = await store.deleteProject(req.params.id);
    if (ok) await revalidateSite();
    res.status(ok ? 200 : 404).json({ ok });
  } catch (err) {
    next(err);
  }
});

adminContentRouter.post("/projects/reorder", async (req, res, next) => {
  try {
    const parsed = idsSchema.safeParse(req.body);
    if (!parsed.success) return res.status(400).json({ ok: false, error: "invalid_input" });
    await store.reorder("projects", parsed.data.ids);
    await revalidateSite();
    res.json({ ok: true });
  } catch (err) {
    next(err);
  }
});

// ---------- team ----------
adminContentRouter.get("/team", async (_req, res, next) => {
  try {
    res.json({ ok: true, items: await store.listTeam(false) });
  } catch (err) {
    next(err);
  }
});

adminContentRouter.post("/team", async (req, res, next) => {
  try {
    const parsed = teamSchema.safeParse(req.body);
    if (!parsed.success) return res.status(400).json({ ok: false, error: "invalid_input", issues: issues(parsed.error) });
    const item = await store.createTeam(parsed.data);
    await revalidateSite();
    res.status(201).json({ ok: true, item });
  } catch (err) {
    next(err);
  }
});

adminContentRouter.put("/team/:id", async (req, res, next) => {
  try {
    const parsed = teamSchema.safeParse(req.body);
    if (!parsed.success) return res.status(400).json({ ok: false, error: "invalid_input", issues: issues(parsed.error) });
    const item = await store.updateTeam(req.params.id, parsed.data);
    if (!item) return res.status(404).json({ ok: false, error: "not_found" });
    await revalidateSite();
    res.json({ ok: true, item });
  } catch (err) {
    next(err);
  }
});

adminContentRouter.delete("/team/:id", async (req, res, next) => {
  try {
    const ok = await store.deleteTeam(req.params.id);
    if (ok) await revalidateSite();
    res.status(ok ? 200 : 404).json({ ok });
  } catch (err) {
    next(err);
  }
});

adminContentRouter.post("/team/reorder", async (req, res, next) => {
  try {
    const parsed = idsSchema.safeParse(req.body);
    if (!parsed.success) return res.status(400).json({ ok: false, error: "invalid_input" });
    await store.reorder("team_members", parsed.data.ids);
    await revalidateSite();
    res.json({ ok: true });
  } catch (err) {
    next(err);
  }
});

// ---------- contact info ----------
adminContentRouter.get("/settings/contact", async (_req, res, next) => {
  try {
    res.json({ ok: true, value: await store.getContactInfo() });
  } catch (err) {
    next(err);
  }
});

adminContentRouter.put("/settings/contact", async (req, res, next) => {
  try {
    const parsed = contactSchema.safeParse(req.body);
    if (!parsed.success) return res.status(400).json({ ok: false, error: "invalid_input", issues: issues(parsed.error) });
    await store.saveContactInfo(parsed.data);
    await revalidateSite();
    res.json({ ok: true, value: parsed.data });
  } catch (err) {
    next(err);
  }
});

// ---------- image upload ----------
// Send the file itself as the request body, with its type as Content-Type (e.g. image/png).
adminContentRouter.post("/uploads", express.raw({ type: "image/*", limit: MAX_UPLOAD }), async (req, res, next) => {
  try {
    if (!Buffer.isBuffer(req.body) || !req.body.length) return res.status(400).json({ ok: false, error: "no_file" });
    const url = await saveImage(req.body);
    if (!url) return res.status(415).json({ ok: false, error: "unsupported_image", message: "Use PNG, JPG, WebP or GIF." });
    res.status(201).json({ ok: true, url });
  } catch (err) {
    next(err);
  }
});
