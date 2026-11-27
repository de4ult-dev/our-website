import { Router } from "express";
import { getContactInfo, listProjects, listTeam } from "../content/store.js";

export const contentRouter = Router();

/** Everything the website shows from the admin: published projects and team, and contact info. */
contentRouter.get("/", async (_req, res, next) => {
  try {
    const [projects, team, contact] = await Promise.all([listProjects(true), listTeam(true), getContactInfo()]);
    res.set("Cache-Control", "public, max-age=30");
    res.json({ ok: true, projects, team, contact });
  } catch (err) {
    next(err);
  }
});
