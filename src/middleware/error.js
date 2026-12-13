const AppError = require("../util/AppError");

const CONSTRAINT_MESSAGES = {
  appointments_provider_no_overlap:
    "That time slot has just been taken. Please choose another.",
  appointments_customer_no_overlap:
    "You already have an appointment at that time.",
  availability_no_overlap:
    "This window overlaps an existing availability window on the same day.",
  ux_users_email: "Email is already registered",
};

function notFound(req, _res, next) {
  next(new AppError(404, `Route not found: ${req.method} ${req.originalUrl}`));
}

// eslint-disable-next-line no-unused-vars
function errorHandler(err, req, res, _next) {
  if (err instanceof AppError) {
    return res
      .status(err.status)
      .json({
        error: err.message,
        ...(err.details && { details: err.details }),
      });
  }
  if (err.type === "entity.parse.failed")
    return res.status(400).json({ error: "Malformed JSON body" });
  if (err.type === "entity.too.large")
    return res.status(413).json({ error: "Request body too large" });

  // PostgreSQL error codes
  if (err.code === "23505")
    return res
      .status(409)
      .json({ error: CONSTRAINT_MESSAGES[err.constraint] || "Already exists" });
  if (err.code === "23P01")
    return res
      .status(409)
      .json({
        error:
          CONSTRAINT_MESSAGES[err.constraint] ||
          "Conflicts with an existing record",
      });
  if (err.code === "23503")
    return res
      .status(409)
      .json({ error: "Referenced record is missing or still in use" });
  if (err.code === "23514")
    return res.status(400).json({ error: "A value violates a database rule" });

  console.error(`[${req.method} ${req.originalUrl}]`, err);
  res.status(500).json({ error: "Internal server error" });
}

module.exports = { notFound, errorHandler };
