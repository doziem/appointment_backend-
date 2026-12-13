const assert = require("node:assert/strict");
const { test, mock } = require("node:test");
const fs = require("node:fs");
const path = require("node:path");
const pool = require("../src/db/pool");

let client;
mock.method(pool, "getPool", () => ({ connect: async () => client }));
const { migrate } = require("../src/db/migrate");

test("migration applies the schema under a transaction-scoped lock", async () => {
  const queries = [];
  let released = false;
  client = {
    query: async (sql) => queries.push(sql),
    release: () => { released = true; },
  };

  await migrate();

  assert.deepEqual(queries, [
    "BEGIN",
    "SELECT pg_advisory_xact_lock(727274)",
    fs.readFileSync(path.join(__dirname, "../src/db/schema.sql"), "utf8"),
    "COMMIT",
  ]);
  assert.equal(released, true);
});

test("migration rolls back and releases the client when schema execution fails", async () => {
  const queries = [];
  const failure = new Error("schema failed");
  let released = false;
  client = {
    query: async (sql) => {
      queries.push(sql);
      if (sql.startsWith("CREATE EXTENSION")) throw failure;
    },
    release: () => { released = true; },
  };

  await assert.rejects(migrate(), failure);
  assert.equal(queries.at(-1), "ROLLBACK");
  assert.equal(released, true);
});
