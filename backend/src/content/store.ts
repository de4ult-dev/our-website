// Reads and writes the website content (projects, team, contact info).
import { pool } from "../db/index.js";
import { contactSchema, type ContactInfo, type ProjectInput, type TeamInput } from "./schemas.js";
import { seedContact, seedProjects, seedTeam } from "./seed.js";

export type ProjectRow = ProjectInput & { id: string; position: number };
export type TeamRow = TeamInput & { id: string; position: number };

type Row<T> = { id: string | number; position: number; published: boolean; data: T };

const toProject = (r: Row<ProjectInput>): ProjectRow => ({ ...r.data, id: String(r.id), position: r.position, published: r.published });
const toTeam = (r: Row<TeamInput>): TeamRow => ({ ...r.data, id: String(r.id), position: r.position, published: r.published });

/** Fills empty tables with the starting content. Safe to run on every start. */
export async function seedContent(): Promise<void> {
  const p = await pool.query<{ n: string }>(`SELECT COUNT(*)::text AS n FROM projects`);
  if (Number(p.rows[0].n) === 0) for (const x of seedProjects) await createProject(x);
  const t = await pool.query<{ n: string }>(`SELECT COUNT(*)::text AS n FROM team_members`);
  if (Number(t.rows[0].n) === 0) for (const x of seedTeam) await createTeam(x);
  const s = await pool.query(`SELECT 1 FROM settings WHERE key = 'contact'`);
  if (!s.rows.length) await saveContactInfo(seedContact);
}

// ---------- projects ----------
export async function listProjects(onlyPublished: boolean): Promise<ProjectRow[]> {
  const { rows } = await pool.query<Row<ProjectInput>>(
    `SELECT id, position, published, data FROM projects ${onlyPublished ? "WHERE published = TRUE" : ""} ORDER BY position, id`,
  );
  return rows.map(toProject);
}

async function nextPosition(table: "projects" | "team_members"): Promise<number> {
  const { rows } = await pool.query<{ n: number | null }>(`SELECT MAX(position) AS n FROM ${table}`);
  return (rows[0].n ?? -1) + 1;
}

export async function slugTaken(slug: string, exceptId?: string): Promise<boolean> {
  const { rows } = await pool.query<{ id: string }>(`SELECT id FROM projects WHERE slug = $1`, [slug]);
  return rows.some((r) => String(r.id) !== exceptId);
}

export async function createProject(input: ProjectInput): Promise<ProjectRow> {
  const { published, slug, ...data } = input;
  const { rows } = await pool.query<Row<ProjectInput>>(
    `INSERT INTO projects (slug, position, published, data) VALUES ($1, $2, $3, $4) RETURNING id, position, published, data`,
    [slug, await nextPosition("projects"), published, JSON.stringify({ ...data, slug })],
  );
  return toProject(rows[0]);
}

export async function updateProject(id: string, input: ProjectInput): Promise<ProjectRow | null> {
  const { published, slug, ...data } = input;
  const { rows } = await pool.query<Row<ProjectInput>>(
    `UPDATE projects SET slug = $1, published = $2, data = $3, updated_at = NOW() WHERE id = $4 RETURNING id, position, published, data`,
    [slug, published, JSON.stringify({ ...data, slug }), id],
  );
  return rows[0] ? toProject(rows[0]) : null;
}

export async function deleteProject(id: string): Promise<boolean> {
  const r = await pool.query(`DELETE FROM projects WHERE id = $1`, [id]);
  return (r.rowCount ?? 0) > 0;
}

// ---------- team ----------
export async function listTeam(onlyPublished: boolean): Promise<TeamRow[]> {
  const { rows } = await pool.query<Row<TeamInput>>(
    `SELECT id, position, published, data FROM team_members ${onlyPublished ? "WHERE published = TRUE" : ""} ORDER BY position, id`,
  );
  return rows.map(toTeam);
}

export async function createTeam(input: TeamInput): Promise<TeamRow> {
  const { published, ...data } = input;
  const { rows } = await pool.query<Row<TeamInput>>(
    `INSERT INTO team_members (position, published, data) VALUES ($1, $2, $3) RETURNING id, position, published, data`,
    [await nextPosition("team_members"), published, JSON.stringify(data)],
  );
  return toTeam(rows[0]);
}

export async function updateTeam(id: string, input: TeamInput): Promise<TeamRow | null> {
  const { published, ...data } = input;
  const { rows } = await pool.query<Row<TeamInput>>(
    `UPDATE team_members SET published = $1, data = $2, updated_at = NOW() WHERE id = $3 RETURNING id, position, published, data`,
    [published, JSON.stringify(data), id],
  );
  return rows[0] ? toTeam(rows[0]) : null;
}

export async function deleteTeam(id: string): Promise<boolean> {
  const r = await pool.query(`DELETE FROM team_members WHERE id = $1`, [id]);
  return (r.rowCount ?? 0) > 0;
}

/** Saves a new order: ids listed first to last. */
export async function reorder(table: "projects" | "team_members", ids: string[]): Promise<void> {
  for (let i = 0; i < ids.length; i++) {
    await pool.query(`UPDATE ${table} SET position = $1 WHERE id = $2`, [i, ids[i]]);
  }
}

// ---------- settings ----------
export async function getContactInfo(): Promise<ContactInfo> {
  const { rows } = await pool.query<{ value: unknown }>(`SELECT value FROM settings WHERE key = 'contact'`);
  const parsed = contactSchema.safeParse(rows[0]?.value ?? seedContact);
  return parsed.success ? parsed.data : seedContact;
}

export async function saveContactInfo(value: ContactInfo): Promise<void> {
  const json = JSON.stringify(value);
  const r = await pool.query(`UPDATE settings SET value = $1, updated_at = NOW() WHERE key = 'contact'`, [json]);
  if (!r.rowCount) await pool.query(`INSERT INTO settings (key, value) VALUES ('contact', $1)`, [json]);
}
