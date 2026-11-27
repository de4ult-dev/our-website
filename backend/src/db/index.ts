import pg from "pg";
import { env } from "../env.js";
import { migrations } from "./migrations.js";

// DATABASE_URL=memory runs on a throwaway in-memory database, for trying the site
// on your computer without installing PostgreSQL. Messages are lost on restart.
export let pool: pg.Pool =
  env.DATABASE_URL === "memory"
    ? new ((await import("pg-mem")).newDb().adapters.createPg().Pool)()
    : new pg.Pool({ connectionString: env.DATABASE_URL, max: 10 });

/** Swap the connection pool (used by tests). */
export function usePool(p: pg.Pool): void {
  pool = p;
}

export const STATUSES = ["new", "read", "replied", "archived"] as const;
export type Status = (typeof STATUSES)[number];

export type ContactRow = {
  id: string;
  name: string;
  email: string;
  phone: string | null;
  company: string | null;
  services: string[];
  budget: string | null;
  message: string;
  locale: string;
  status: Status;
  emailed: boolean;
  created_at: Date;
};

const COLUMNS = "id, name, email, phone, company, services, budget, message, locale, status, emailed, created_at";

/** Creates or updates tables. Runs on every start; each migration only runs once. */
export async function migrate(db: pg.Pool = pool): Promise<void> {
  await db.query(`CREATE TABLE IF NOT EXISTS schema_migrations (id TEXT PRIMARY KEY, run_at TIMESTAMPTZ NOT NULL DEFAULT NOW())`);
  const done = new Set((await db.query<{ id: string }>(`SELECT id FROM schema_migrations`)).rows.map((r) => r.id));
  for (const m of migrations) {
    if (done.has(m.id)) continue;
    await db.query(m.sql);
    await db.query(`INSERT INTO schema_migrations (id) VALUES ($1)`, [m.id]);
    console.log(`Migration applied: ${m.id}`);
  }
}

export async function saveContact(c: {
  name: string;
  email: string;
  phone?: string;
  company?: string;
  services: string[];
  budget?: string;
  message: string;
  locale: string;
  ip?: string | null;
  userAgent?: string | null;
}): Promise<string> {
  const { rows } = await pool.query<{ id: string }>(
    `INSERT INTO contact_messages (name, email, phone, company, services, budget, message, locale, ip, user_agent)
     VALUES ($1, $2, $3, $4, $5, $6, $7, $8, $9, $10) RETURNING id`,
    [c.name, c.email, c.phone ?? null, c.company ?? null, c.services, c.budget ?? null, c.message, c.locale, c.ip ?? null, c.userAgent ?? null],
  );
  return String(rows[0].id);
}

export async function markEmailed(id: string): Promise<void> {
  await pool.query(`UPDATE contact_messages SET emailed = TRUE WHERE id = $1`, [id]);
}

/** Messages, newest first. Optional search text (name, email, company, message) and status filter. */
export async function listContacts(opts: { take: number; skip: number; q?: string; status?: Status }): Promise<{ total: number; items: ContactRow[] }> {
  const where: string[] = [];
  const args: unknown[] = [];
  if (opts.status) {
    args.push(opts.status);
    where.push(`status = $${args.length}`);
  }
  if (opts.q) {
    args.push(`%${opts.q.toLowerCase()}%`);
    const n = args.length;
    where.push(`(LOWER(name) LIKE $${n} OR LOWER(email) LIKE $${n} OR LOWER(COALESCE(company, '')) LIKE $${n} OR LOWER(message) LIKE $${n})`);
  }
  const w = where.length ? `WHERE ${where.join(" AND ")}` : "";
  const count = await pool.query<{ n: string }>(`SELECT COUNT(*)::text AS n FROM contact_messages ${w}`, args);
  const items = await pool.query<ContactRow>(
    `SELECT ${COLUMNS} FROM contact_messages ${w} ORDER BY created_at DESC LIMIT $${args.length + 1} OFFSET $${args.length + 2}`,
    [...args, opts.take, opts.skip],
  );
  return { total: Number(count.rows[0].n), items: items.rows.map(fix) };
}

/** Number of messages per status, plus the total and those from the last 7 days. */
export async function contactStats(): Promise<Record<Status | "total" | "week", number>> {
  const { rows } = await pool.query<{ status: Status; n: string }>(`SELECT status, COUNT(*)::text AS n FROM contact_messages GROUP BY status`);
  const week = await pool.query<{ n: string }>(`SELECT COUNT(*)::text AS n FROM contact_messages WHERE created_at > $1`, [new Date(Date.now() - 7 * 864e5)]);
  const out = { new: 0, read: 0, replied: 0, archived: 0, total: 0, week: Number(week.rows[0].n) };
  for (const r of rows) {
    out[r.status] = Number(r.n);
    out.total += Number(r.n);
  }
  return out;
}

export async function getContact(id: string): Promise<ContactRow | null> {
  const { rows } = await pool.query<ContactRow>(`SELECT ${COLUMNS} FROM contact_messages WHERE id = $1`, [id]);
  return rows[0] ? fix(rows[0]) : null;
}

export async function setContactStatus(id: string, status: Status): Promise<boolean> {
  const r = await pool.query(`UPDATE contact_messages SET status = $1 WHERE id = $2`, [status, id]);
  return (r.rowCount ?? 0) > 0;
}

export async function deleteContact(id: string): Promise<boolean> {
  const r = await pool.query(`DELETE FROM contact_messages WHERE id = $1`, [id]);
  return (r.rowCount ?? 0) > 0;
}

function fix(r: ContactRow): ContactRow {
  return { ...r, id: String(r.id) };
}
