import { z } from "zod";

/** Text in both languages. */
export const localized = (max = 2000) => z.object({ en: z.string().trim().max(max).default(""), ar: z.string().trim().max(max).default("") });
const img = z.string().trim().max(500).regex(/^(https?:\/\/|\/)/, "must be a URL").or(z.literal(""));
const color = z.string().regex(/^#[0-9a-fA-F]{6}$/, "must be a hex colour like #701F36");

export const projectSchema = z.object({
  slug: z.string().trim().min(2).max(60).regex(/^[a-z0-9]+(-[a-z0-9]+)*$/, "use lowercase letters, numbers and dashes"),
  published: z.boolean().default(true),
  name: localized(120),
  categories: z.array(z.enum(["web", "mobile", "erp", "saas", "design"])).max(5).default([]),
  status: z.enum(["live", "soon"]).default("live"),
  /** "product" = built and owned by DEFAULT; "concept" = a self-initiated design study (no client) */
  type: z.enum(["client", "product", "concept"]).default("client"),
  /** Screenshots shown on the card and in a gallery on the project page */
  gallery: z.array(img).max(24).default([]),
  tags: z.array(localized(40)).max(6).default([]),
  summary: localized(400),
  cover: img.optional(),
  color: color.default("#701F36"),
  textColor: color.default("#FFD9A8"),
  mockup: z.enum(["phone", "screen"]).default("screen"),
  soonNote: localized(120).optional(),
  caseStudy: z
    .object({
      lead: localized(400),
      meta: z.array(z.object({ label: localized(40), value: localized(120) })).max(8).default([]),
      overview: localized(),
      challenge: localized(),
      solution: localized(),
      features: z.array(z.object({ title: localized(80), text: localized(400) })).max(12).default([]),
      tech: z.array(z.string().trim().max(60)).max(20).default([]),
      result: localized(),
      quote: z.object({ text: localized(600), by: localized(120) }).optional(),
      screens: z.array(img).max(3).default([]),
    })
    .optional(),
});
export type ProjectInput = z.infer<typeof projectSchema>;

export const teamSchema = z.object({
  published: z.boolean().default(true),
  name: localized(80),
  role: localized(80),
  photo: img.optional(),
});
export type TeamInput = z.infer<typeof teamSchema>;

export const contactSchema = z.object({
  email: z.string().trim().max(200).default(""),
  phone: z.string().trim().max(40).default(""),
  whatsapp: z.string().trim().max(20).regex(/^\d*$/, "digits only, with country code, e.g. 2010XXXXXXXX").default(""),
  address: localized(200),
  city: localized(80),
  hours: localized(120),
  linkedin: z.string().trim().max(300).default(""),
  facebook: z.string().trim().max(300).default(""),
  instagram: z.string().trim().max(300).default(""),
});
export type ContactInfo = z.infer<typeof contactSchema>;
