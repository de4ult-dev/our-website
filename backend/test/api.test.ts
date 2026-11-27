// End-to-end check of the API against an in-memory Postgres (pg-mem). Run: npm test
import { test, before, after } from "node:test";
import assert from "node:assert/strict";
import type { AddressInfo } from "node:net";
import type { Server } from "node:http";

process.env.DATABASE_URL ??= "postgresql://test:test@localhost:5432/test";
process.env.ADMIN_TOKEN = "test-admin-token-123456";
process.env.ADMIN_PASSWORD = "correct-horse";
process.env.UPLOAD_DIR = (await import("node:fs")).mkdtempSync((await import("node:path")).join((await import("node:os")).tmpdir(), "ow-up-"));
process.env.PUBLIC_URL = "http://api.test";
process.env.CORS_ORIGINS = "http://localhost:3000";

const { newDb } = await import("pg-mem");
const db = await import("../src/db/index.js");
const { createApp } = await import("../src/app.js");
const { seedContent } = await import("../src/content/store.js");

let server: Server;
let base = "";

before(async () => {
  const mem = newDb();
  const { Pool } = mem.adapters.createPg();
  db.usePool(new Pool());
  await db.migrate();
  await seedContent();
  await seedContent(); // running twice must not duplicate
  server = createApp().listen(0);
  base = `http://127.0.0.1:${(server.address() as AddressInfo).port}`;
});

after(() => server.close());

const post = (body: unknown) =>
  fetch(`${base}/api/contact`, { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify(body) });

test("saves a valid message", async () => {
  const res = await post({ name: "Sara Ali", email: "sara@example.com", services: ["Website"], message: "We need a new company website.", locale: "en" });
  assert.equal(res.status, 201);
  const json = await res.json();
  assert.equal(json.ok, true);
  assert.ok(json.id);
});

test("rejects bad input", async () => {
  const res = await post({ name: "A", email: "not-an-email", message: "short" });
  assert.equal(res.status, 400);
});

test("drops spam that fills the hidden field", async () => {
  const res = await post({ name: "Bot", email: "bot@example.com", message: "Buy cheap things now!!!", website: "http://spam" });
  assert.equal(res.status, 201);
});

const admin = (path: string, token: string, init: RequestInit = {}) =>
  fetch(`${base}/api/admin${path}`, { ...init, headers: { "Content-Type": "application/json", Authorization: `Bearer ${token}`, ...(init.headers || {}) } });

test("admin login rejects a wrong password", async () => {
  const res = await fetch(`${base}/api/admin/login`, { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ password: "nope" }) });
  assert.equal(res.status, 401);
  assert.equal((await fetch(`${base}/api/admin/messages`)).status, 401);
  assert.equal((await admin("/messages", "forged.token")).status, 401);
});

test("admin can log in, search, change status and delete", async () => {
  await post({ name: "Omar Hassan", email: "omar@shop.eg", company: "Hassan Shop", services: ["ERP system"], message: "We need an ERP for our three branches.", locale: "ar" });

  const login = await fetch(`${base}/api/admin/login`, { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ password: "correct-horse" }) });
  assert.equal(login.status, 200);
  const { token } = await login.json();
  assert.ok(token);

  const all = await (await admin("/messages", token)).json();
  assert.equal(all.total, 2);
  assert.equal(all.items[0].email, "omar@shop.eg");
  assert.equal(all.items[0].status, "new");

  const found = await (await admin("/messages?q=branches", token)).json();
  assert.equal(found.total, 1);
  const id = found.items[0].id;

  assert.equal((await admin(`/messages/${id}`, token, { method: "PATCH", body: JSON.stringify({ status: "replied" }) })).status, 200);
  assert.equal((await admin(`/messages/${id}`, token, { method: "PATCH", body: JSON.stringify({ status: "bogus" }) })).status, 400);
  const replied = await (await admin("/messages?status=replied", token)).json();
  assert.equal(replied.total, 1);

  const stats = (await (await admin("/stats", token)).json()).stats;
  assert.equal(stats.total, 2);
  assert.equal(stats.new, 1);
  assert.equal(stats.replied, 1);
  assert.equal(stats.week, 2);

  assert.equal((await admin(`/messages/${id}`, token, { method: "DELETE" })).status, 200);
  assert.equal((await admin(`/messages/${id}`, token)).status, 404);
});

test("ADMIN_TOKEN works as an API key", async () => {
  const res = await admin("/messages", "test-admin-token-123456");
  assert.equal(res.status, 200);
  assert.equal((await res.json()).total, 1);
});

test("public content has the starting projects, team and contact info", async () => {
  const c = await (await fetch(`${base}/api/content`)).json();
  assert.deepEqual(c.projects.map((p: { slug: string }) => p.slug), ["my-coach", "erp"]);
  assert.equal(c.team.length, 4);
  assert.ok(c.contact.email);
});

test("admin can manage projects", async () => {
  const token = "test-admin-token-123456";
  const draft = {
    slug: "clinic-booking",
    published: false,
    name: { en: "Clinic Booking", ar: "حجز العيادات" },
    categories: ["web"],
    status: "live",
    tags: [{ en: "Web app", ar: "تطبيق ويب" }],
    summary: { en: "Online booking for clinics.", ar: "حجز أونلاين للعيادات." },
    mockup: "screen",
    color: "#701F36",
    textColor: "#FFFFFF",
  };
  assert.equal((await admin("/projects", token, { method: "POST", body: JSON.stringify({ ...draft, slug: "Bad Slug" }) })).status, 400);
  const created = await (await admin("/projects", token, { method: "POST", body: JSON.stringify(draft) })).json();
  assert.equal(created.item.slug, "clinic-booking");
  assert.equal((await admin("/projects", token, { method: "POST", body: JSON.stringify(draft) })).status, 409);

  // Hidden projects stay off the public site
  let pub = await (await fetch(`${base}/api/content`)).json();
  assert.equal(pub.projects.some((p: { slug: string }) => p.slug === "clinic-booking"), false);

  const put = await admin(`/projects/${created.item.id}`, token, { method: "PUT", body: JSON.stringify({ ...draft, published: true }) });
  assert.equal(put.status, 200);
  const all = (await (await admin("/projects", token)).json()).items as { id: string; slug: string }[];
  await admin("/projects/reorder", token, { method: "POST", body: JSON.stringify({ ids: [created.item.id, ...all.filter((p) => p.id !== created.item.id).map((p) => p.id)] }) });
  pub = await (await fetch(`${base}/api/content`)).json();
  assert.equal(pub.projects[0].slug, "clinic-booking");
  assert.equal(pub.projects[0].name.ar, "حجز العيادات");

  assert.equal((await admin(`/projects/${created.item.id}`, token, { method: "DELETE" })).status, 200);
  pub = await (await fetch(`${base}/api/content`)).json();
  assert.equal(pub.projects.length, 2);
});

test("admin can manage the team and contact info", async () => {
  const token = "test-admin-token-123456";
  const m = await (await admin("/team", token, { method: "POST", body: JSON.stringify({ name: { en: "Mona", ar: "منى" }, role: { en: "Designer", ar: "مصممة" } }) })).json();
  assert.ok(m.item.id);
  const upd = await admin(`/team/${m.item.id}`, token, { method: "PUT", body: JSON.stringify({ name: { en: "Mona Adel", ar: "منى عادل" }, role: { en: "Lead Designer", ar: "مصممة أولى" }, published: true }) });
  assert.equal(upd.status, 200);
  let pub = await (await fetch(`${base}/api/content`)).json();
  assert.equal(pub.team.at(-1).name.en, "Mona Adel");
  assert.equal((await admin(`/team/${m.item.id}`, token, { method: "DELETE" })).status, 200);

  const contact = { email: "hello@default.eg", phone: "+20 100 123 4567", whatsapp: "201001234567", address: { en: "Cairo, Egypt", ar: "القاهرة، مصر" }, city: { en: "Cairo, Egypt", ar: "القاهرة، مصر" }, hours: { en: "Sun–Thu", ar: "الأحد–الخميس" }, linkedin: "https://linkedin.com/company/default", facebook: "", instagram: "" };
  assert.equal((await admin("/settings/contact", token, { method: "PUT", body: JSON.stringify({ ...contact, whatsapp: "+20 100" }) })).status, 400);
  assert.equal((await admin("/settings/contact", token, { method: "PUT", body: JSON.stringify(contact) })).status, 200);
  pub = await (await fetch(`${base}/api/content`)).json();
  assert.equal(pub.contact.email, "hello@default.eg");
  assert.equal(pub.contact.whatsapp, "201001234567");
});

test("image upload accepts real images only and serves them", async () => {
  const token = "test-admin-token-123456";
  const png = Buffer.from("iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAYAAAAfFcSJAAAADUlEQVR42mP8z8BQDwAEhQGAhKmMIQAAAABJRU5ErkJggg==", "base64");
  const up = await fetch(`${base}/api/admin/uploads`, { method: "POST", headers: { "Content-Type": "image/png", Authorization: `Bearer ${token}` }, body: png });
  assert.equal(up.status, 201);
  const { url } = await up.json();
  assert.match(url, /^http:\/\/api\.test\/uploads\/[a-z0-9-]+\.png$/);
  const served = await fetch(`${base}${new URL(url).pathname}`);
  assert.equal(served.status, 200);
  assert.equal(Buffer.from(await served.arrayBuffer()).length, png.length);

  const fake = await fetch(`${base}/api/admin/uploads`, { method: "POST", headers: { "Content-Type": "image/png", Authorization: `Bearer ${token}` }, body: Buffer.from("<svg onload=alert(1)></svg>") });
  assert.equal(fake.status, 415);
  const anon = await fetch(`${base}/api/admin/uploads`, { method: "POST", headers: { "Content-Type": "image/png" }, body: png });
  assert.equal(anon.status, 401);
});

test("health check reports the database", async () => {
  const res = await fetch(`${base}/health`);
  assert.equal(res.status, 200);
});
