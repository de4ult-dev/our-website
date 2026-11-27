import { z } from "zod";

const schema = z.object({
  NODE_ENV: z.enum(["development", "production", "test"]).default("development"),
  PORT: z.coerce.number().default(4000),
  DATABASE_URL: z.string().min(1, "DATABASE_URL is required"),
  // Comma-separated list of sites allowed to call the API, e.g. https://default.com,https://www.default.com
  CORS_ORIGINS: z.string().default("http://localhost:3000"),
  // Password for the admin dashboard at /admin
  ADMIN_PASSWORD: z.string().min(8, "ADMIN_PASSWORD must be at least 8 characters"),
  // Long random secret. Signs admin logins, and also works as an API key: Authorization: Bearer <ADMIN_TOKEN>
  ADMIN_TOKEN: z.string().min(16, "ADMIN_TOKEN must be at least 16 characters"),
  // Email (optional). If SMTP_HOST is empty, messages are only saved to the database.
  SMTP_HOST: z.string().optional().default(""),
  SMTP_PORT: z.coerce.number().default(587),
  SMTP_USER: z.string().optional().default(""),
  SMTP_PASS: z.string().optional().default(""),
  MAIL_FROM: z.string().optional().default(""),
  MAIL_TO: z.string().optional().default(""),
  TRUST_PROXY: z.coerce.number().default(1),
  // Public address of this API, used to build links to uploaded images
  PUBLIC_URL: z.string().default("http://localhost:4000"),
  // Folder where uploaded images are kept
  UPLOAD_DIR: z.string().default("./uploads"),
  // Website address the API can reach, so the site refreshes right after you save in the admin.
  // Leave empty to let the site refresh by itself within a few minutes.
  FRONTEND_URL: z.string().optional().default(""),
  // Shared secret for that refresh call. Must match REVALIDATE_SECRET in the frontend.
  REVALIDATE_SECRET: z.string().optional().default(""),
});

const parsed = schema.safeParse(process.env);
if (!parsed.success) {
  console.error("Invalid environment variables:", z.prettifyError(parsed.error));
  process.exit(1);
}

export const env = parsed.data;
export const corsOrigins = env.CORS_ORIGINS.split(",").map((s) => s.trim()).filter(Boolean);
export const mailEnabled = Boolean(env.SMTP_HOST && env.MAIL_TO && env.MAIL_FROM);
