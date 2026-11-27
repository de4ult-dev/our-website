import { Router, type NextFunction, type Request, type Response } from "express";
import rateLimit from "express-rate-limit";
import { z } from "zod";
import { markEmailed, saveContact } from "../db/index.js";
import { sendContactMail } from "../lib/mailer.js";

export const contactRouter = Router();

const contactSchema = z.object({
  name: z.string().trim().min(2).max(120),
  email: z.email().trim().max(200),
  phone: z.string().trim().max(40).optional(),
  company: z.string().trim().max(160).optional(),
  services: z.array(z.string().trim().max(60)).max(10).default([]),
  budget: z.string().trim().max(80).optional(),
  message: z.string().trim().min(10).max(5000),
  locale: z.enum(["en", "ar"]).default("en"),
  website: z.string().optional(), // honeypot: must stay empty
});

// 5 messages per 10 minutes per visitor.
const limiter = rateLimit({ windowMs: 10 * 60 * 1000, limit: 5, standardHeaders: "draft-8", legacyHeaders: false });

contactRouter.post("/", limiter, async (req: Request, res: Response, next: NextFunction) => {
  try {
    const parsed = contactSchema.safeParse(req.body);
    if (!parsed.success) {
      return res.status(400).json({ ok: false, error: "invalid_input", issues: parsed.error.issues.map((i) => ({ path: i.path.join("."), message: i.message })) });
    }
    const { website, ...data } = parsed.data;
    // Bots fill the hidden field. Pretend it worked and drop the message.
    if (website) return res.status(201).json({ ok: true });

    const id = await saveContact({ ...data, ip: req.ip ?? null, userAgent: req.get("user-agent")?.slice(0, 300) ?? null });
    const emailed = await sendContactMail(data);
    if (emailed) await markEmailed(id);

    return res.status(201).json({ ok: true, id });
  } catch (err) {
    next(err);
  }
});
