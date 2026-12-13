const fs = require("fs");
const path = require("path");
const { getPool, closePool } = require("./pool");

async function migrate() {
  const sql = fs.readFileSync(path.join(__dirname, "schema.sql"), "utf8");
  const client = await getPool().connect();
  let releaseError;
  let inTransaction = false;
  try {
    await client.query("BEGIN");
    inTransaction = true;
    await client.query("SELECT pg_advisory_xact_lock(727274)");
    await client.query(sql);
    await client.query("COMMIT");
    inTransaction = false;
  } catch (error) {
    if (inTransaction) {
      try {
        await client.query("ROLLBACK");
      } catch (rollbackError) {
        releaseError = rollbackError;
        throw new AggregateError([error, rollbackError], "Migration and rollback failed");
      }
    } else {
      releaseError = error;
    }
    throw error;
  } finally {
    client.release(releaseError);
  }
}

async function waitForDb(retries = 30, delayMs = 2000) {
  for (let i = 1; i <= retries; i++) {
    try {
      await getPool().query("SELECT 1");
      return;
    } catch (err) {
      if (i === retries) throw err;
      console.log(
        `Waiting for database (${i}/${retries}): ${err.code || err.message}`,
      );
      await new Promise((r) => setTimeout(r, delayMs));
    }
  }
}

module.exports = { migrate, waitForDb };

if (require.main === module) {
  const { config } = require("../config");
  (async () => {
    try {
      if (!config.databaseUrl) throw new Error("DATABASE_URL is required");
      await waitForDb();
      await migrate();
      console.log("Migration complete.");
    } finally {
      await closePool();
    }
  })().catch((e) => {
    console.error(e);
    process.exitCode = 1;
  });
}
