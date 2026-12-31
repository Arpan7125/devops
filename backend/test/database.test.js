// These tests use a real PostgreSQL server. They create their own database and
// delete it afterwards, so they never touch existing data.
import assert from "node:assert/strict";
import { randomUUID } from "node:crypto";
import { after, before, test } from "node:test";
import { setTimeout as sleep } from "node:timers/promises";
import pg from "pg";
import { app } from "../src/app.js";
import { getPool, initializeDatabase } from "../src/db.js";

const serverUrl =
  process.env.TEST_DATABASE_URL || "postgresql://postgres:postgres@localhost:5432/postgres";
const database = `devops_test_${randomUUID().slice(0, 8)}`;
const admin = new pg.Client({ connectionString: serverUrl });
let server;
let baseUrl;

before(async () => {
  await admin.connect();
  await admin.query(`CREATE DATABASE ${database}`);
  const url = new URL(serverUrl);
  url.pathname = `/${database}`;
  process.env.DATABASE_URL = url.href;

  server = app.listen(0);
  await new Promise((resolve) => server.once("listening", resolve));
  baseUrl = `http://localhost:${server.address().port}`;
});

after(async () => {
  server?.close();
  await getPool().end();
  await admin.query(`DROP DATABASE IF EXISTS ${database} WITH (FORCE)`);
  await admin.end();
});

const health = () => fetch(`${baseUrl}/api/health`);

test("health reports an error while the table is missing", async () => {
  const response = await health();
  assert.equal(response.status, 500);
  assert.deepEqual(await response.json(), { status: "error", message: "Database unavailable" });
});

test("setup creates the table and stores the version once, even when run twice", async () => {
  await initializeDatabase();
  await initializeDatabase();
  const { rows } = await getPool().query("SELECT name, value FROM app_meta");
  assert.deepEqual(rows, [{ name: "app_version", value: "1.0.0" }]);
});

test("health returns the version that is stored in the database", async () => {
  await getPool().query("UPDATE app_meta SET value = '2.3.4' WHERE name = 'app_version'");
  const response = await health();
  assert.equal(response.status, 200);
  assert.deepEqual(await response.json(), { status: "healthy", service: "backend", version: "2.3.4" });
});

test("setup keeps a version that is already stored", async () => {
  await initializeDatabase();
  assert.equal((await (await health()).json()).version, "2.3.4");
});

test("the backend survives losing its database connections", async () => {
  await health();
  const { rowCount } = await admin.query(
    "SELECT pg_terminate_backend(pid) FROM pg_stat_activity WHERE datname = $1",
    [database]
  );
  assert.ok(rowCount > 0);
  await sleep(200);
  assert.equal((await health()).status, 200);
});
