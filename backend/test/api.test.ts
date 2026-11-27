// End-to-end check of the API against an in-memory Postgres (pg-mem). Run: npm test
import { test, before, after } from "node:test";
import assert from "node:assert/strict";
import type { AddressInfo } from "node:net";
import type { Server } from "node:http";

process.env.DATABASE_URL ??= "postgresql://test:test@localhost:5432/test";
process.env.ADMIN_TOKEN = "test-admin-token-123456";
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

test("admin list needs the token", async () => {
  assert.equal((await fetch(`${base}/api/contact`)).status, 401);
  const res = await fetch(`${base}/api/contact`, { headers: { Authorization: "Bearer test-admin-token-123456" } });
  assert.equal(res.status, 200);
  const json = await res.json();
  assert.equal(json.total, 1);
  assert.equal(json.items[0].email, "sara@example.com");
  assert.deepEqual(json.items[0].services, ["Website"]);
});

test("health check reports the database", async () => {
  const res = await fetch(`${base}/health`);
  assert.equal(res.status, 200);
});
