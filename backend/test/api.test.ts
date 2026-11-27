// End-to-end check of the API against an in-memory Postgres (pg-mem). Run: npm test
import { test, before, after } from "node:test";
import assert from "node:assert/strict";
import type { AddressInfo } from "node:net";
import type { Server } from "node:http";

process.env.DATABASE_URL ??= "postgresql://test:test@localhost:5432/test";
process.env.ADMIN_TOKEN = "test-admin-token-123456";
process.env.ADMIN_PASSWORD = "correct-horse";
process.env.CORS_ORIGINS = "http://localhost:3000";

const { newDb } = await import("pg-mem");
const db = await import("../src/db/index.js");
const { createApp } = await import("../src/app.js");

let server: Server;
let base = "";

before(async () => {
  const mem = newDb();
  const { Pool } = mem.adapters.createPg();
  db.usePool(new Pool());
  await db.migrate();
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

test("health check reports the database", async () => {
  const res = await fetch(`${base}/health`);
  assert.equal(res.status, 200);
});
