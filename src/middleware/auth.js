const jwt = require("jsonwebtoken");
const { config } = require("../config");
const { query } = require("../db/pool");
const AppError = require("../util/AppError");

function signToken(user) {
  return jwt.sign({ sub: String(user.id), role: user.role }, config.jwtSecret, {
    expiresIn: config.jwtExpiresIn,
  });
}

async function authenticate(req, _res, next) {
  const header = req.headers.authorization || "";
  const [scheme, token] = header.split(" ");
  if (scheme !== "Bearer" || !token)
    throw new AppError(401, "Authentication required");
  let payload;
  try {
    payload = jwt.verify(token, config.jwtSecret);
  } catch {
    throw new AppError(401, "Invalid or expired token");
  }
  const { rows } = await query(
    "SELECT id, name, email, phone, role FROM users WHERE id = $1",
    [payload.sub],
  );
  if (!rows[0]) throw new AppError(401, "Account no longer exists");
  req.user = rows[0];
  next();
}

const requireRole = (role) => (req, _res, next) => {
  if (req.user.role !== role)
    throw new AppError(403, `Only ${role}s can do this`);
  next();
};

async function loadProvider(req, _res, next) {
  const { rows } = await query(
    "SELECT id FROM provider_profiles WHERE user_id = $1",
    [req.user.id],
  );
  if (!rows[0]) throw new AppError(404, "Provider profile not found");
  req.providerId = rows[0].id;
  next();
}

module.exports = { signToken, authenticate, requireRole, loadProvider };
