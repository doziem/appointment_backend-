require("dotenv").config({ quiet: true });

const env = process.env;

const config = {
  env: env.NODE_ENV || "development",
  port: Number(env.PORT) || 4000,
  databaseUrl: env.DATABASE_URL,
  dbSsl: env.DB_SSL === "true",
  jwtSecret: env.JWT_SECRET,
  jwtExpiresIn: env.JWT_EXPIRES_IN || "1d",
  timezone: env.APP_TIMEZONE || "Africa/Lagos",
  slotStepMinutes: Number(env.SLOT_STEP_MINUTES) || 30,
  maxAdvanceDays: Number(env.MAX_ADVANCE_DAYS) || 90,
  corsOrigin: env.CORS_ORIGIN ? env.CORS_ORIGIN.trim() : "",
  authRateLimit: Number(env.AUTH_RATE_LIMIT) || 30,
};

function validateConfig() {
  const problems = [];
  if (!config.databaseUrl) problems.push("DATABASE_URL is required");
  if (!config.jwtSecret || config.jwtSecret.length < 16)
    problems.push("JWT_SECRET is required (at least 16 characters)");
  if (!config.corsOrigin) {
    problems.push("CORS_ORIGIN is required");
  } else if (config.corsOrigin === "*" || config.corsOrigin.includes(",")) {
    problems.push("CORS_ORIGIN must contain only your frontend origin");
  }
  try {
    new Intl.DateTimeFormat("en", { timeZone: config.timezone });
  } catch {
    problems.push(
      `APP_TIMEZONE "${config.timezone}" is not a valid IANA timezone`,
    );
  }
  if (!/^[A-Za-z0-9_/+-]+$/.test(config.timezone))
    problems.push("APP_TIMEZONE contains invalid characters");
  if (config.slotStepMinutes < 5 || config.slotStepMinutes > 240)
    problems.push("SLOT_STEP_MINUTES must be between 5 and 240");
  if (problems.length) {
    throw new Error("Invalid configuration:\n - " + problems.join("\n - "));
  }
}

module.exports = { config, validateConfig };
