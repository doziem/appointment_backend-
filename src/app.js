const express = require("express");
const helmet = require("helmet");
const cors = require("cors");
const { config } = require("./config");
const { query } = require("./db/pool");
const { notFound, errorHandler } = require("./middleware/error");

const app = express();
app.set("trust proxy", 1);
app.use(helmet());
app.use(
  cors({
    origin: config.corsOrigin ? [config.corsOrigin] : false,
  }),
);
app.use(express.json({ limit: "100kb" }));

app.get("/health", async (_req, res) => {
  try {
    await query("SELECT 1");
    res.json({ status: "ok", timezone: config.timezone });
  } catch {
    res.status(503).json({ status: "db_unavailable" });
  }
});

app.use("/api/v1/auth", require("./routes/auth"));
app.use("/api/v1/services", require("./routes/services"));
app.use("/api/v1/availability", require("./routes/availability"));
app.use("/api/v1/appointment", require("./routes/appointment"));
app.use('/api/v1/provider', require('./routes/provider'));

app.use(notFound);
app.use(errorHandler);

module.exports = app;
