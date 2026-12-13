const { config, validateConfig } = require("./config");
const { waitForDb, migrate } = require("./db/migrate");
const { closePool } = require("./db/pool");

async function main() {
  validateConfig();
  await waitForDb();
  await migrate();
  const app = require("./app");
  const server = app.listen(config.port, "0.0.0.0", () => {
    console.log(`Appointment Booking API listening on :${config.port}`);
  });

  const shutdown = (sig) => {
    console.log(`${sig} received, shutting down`);
    server.close(async () => {
      await closePool();
      process.exit(0);
    });
    setTimeout(() => process.exit(1), 10000).unref();
  };
  process.on("SIGTERM", () => shutdown("SIGTERM"));
  process.on("SIGINT", () => shutdown("SIGINT"));
}

main().catch((err) => {
  console.error(err.message || err);
  process.exit(1);
});
