import nodemailer from "nodemailer";
import { env, mailEnabled } from "../env.js";

const transporter = mailEnabled
  ? nodemailer.createTransport({
      host: env.SMTP_HOST,
      port: env.SMTP_PORT,
      secure: env.SMTP_PORT === 465,
      auth: env.SMTP_USER ? { user: env.SMTP_USER, pass: env.SMTP_PASS } : undefined,
    })
  : null;

const esc = (s: string) => s.replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" })[c]!);

export type ContactMail = {
  name: string;
  email: string;
  phone?: string | null;
  company?: string | null;
  services: string[];
  budget?: string | null;
  message: string;
  locale: string;
};

/** Emails a new contact message to MAIL_TO. Returns false when email is not set up or sending fails. */
export async function sendContactMail(m: ContactMail): Promise<boolean> {
  if (!transporter) return false;
  const rows: [string, string][] = [
    ["Name", m.name],
    ["Email", m.email],
    ["Phone", m.phone || "—"],
    ["Company", m.company || "—"],
    ["Needs", m.services.length ? m.services.join(", ") : "—"],
    ["Budget", m.budget || "—"],
    ["Language", m.locale],
  ];
  const text = rows.map(([k, v]) => `${k}: ${v}`).join("\n") + `\n\n${m.message}`;
  const html =
    `<table cellpadding="6" style="font-family:sans-serif;font-size:14px">` +
    rows.map(([k, v]) => `<tr><td style="color:#701F36;font-weight:bold">${k}</td><td>${esc(v)}</td></tr>`).join("") +
    `</table><p style="font-family:sans-serif;font-size:14px;white-space:pre-wrap">${esc(m.message)}</p>`;
  try {
    await transporter.sendMail({
      from: env.MAIL_FROM,
      to: env.MAIL_TO,
      replyTo: m.email,
      subject: `New website message from ${m.name}`,
      text,
      html,
    });
    return true;
  } catch (err) {
    console.error("Failed to send contact email:", err);
    return false;
  }
}
