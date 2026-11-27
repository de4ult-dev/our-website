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
  emailed: boolean;
  created_at: Date;
};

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

export async function listContacts(take: number, skip: number): Promise<{ total: number; items: ContactRow[] }> {
  const [items, count] = await Promise.all([
    pool.query<ContactRow>(
      `SELECT id, name, email, phone, company, services, budget, message, locale, emailed, created_at
       FROM contact_messages ORDER BY created_at DESC LIMIT $1 OFFSET $2`,
      [take, skip],
    ),
    pool.query<{ n: string }>(`SELECT COUNT(*)::text AS n FROM contact_messages`),
  ]);
  return { total: Number(count.rows[0].n), items: items.rows };
}
