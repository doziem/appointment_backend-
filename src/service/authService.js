const bcrypt = require("bcryptjs");
const authRepo = require("../repo/auth");
const { signToken } = require("../middleware/auth");
const AppError = require("../util/AppError");

async function register(input) {
  const passwordHash = await bcrypt.hash(input.password, 12);

  const user = await authRepo.registerUser({
    name: input.name,
    email: input.email,
    phone: input.phone,
    passwordHash,
    role: input.role,
    businessName: input.business_name,
    category: input.category,
  });

  return { token: signToken(user), user };
}

async function login({ email, password }) {
  const { rows } = await authRepo.getUserByEmail(email);

  const user = rows[0];
  const passwordMatches =
    user &&
    Buffer.byteLength(password, "utf8") <= 72 &&
    (await bcrypt.compare(password, user.password_hash));

  if (!passwordMatches) {
    throw new AppError(401, "Invalid email or password");
  }

  return { token: signToken(user), user };
}

module.exports = { register, login };
