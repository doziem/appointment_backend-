const assert = require("node:assert/strict");
const { test, mock } = require("node:test");
const bcrypt = require("bcryptjs");
const authMiddleware = require("../src/middleware/auth");
const authRepo = require("../src/repo/auth");

const user = {
  id: 21,
  name: "Customer",
  email: "customer@example.com",
  phone: null,
  role: "customer",
};
const storedUser = { ...user, password_hash: "hashed-password" };
let savedRegistration;
let compareCalls = 0;

mock.method(bcrypt, "hash", async (password, rounds) => {
  assert.equal(password, "password-123");
  assert.equal(rounds, 12);
  return "hashed-password";
});
mock.method(bcrypt, "compare", async (password, passwordHash) => {
  compareCalls += 1;
  return password === "password-123" && passwordHash === "hashed-password";
});
mock.method(authMiddleware, "signToken", (authenticatedUser) => {
  return `token-${authenticatedUser.id}`;
});
mock.method(authRepo, "registerUser", async (input) => {
  savedRegistration = input;
  return user;
});
mock.method(authRepo, "getUserByEmail", async (email) => ({
  rows: email === user.email ? [storedUser] : [],
}));

const authService = require("../src/service/authService");

test("registration hashes the password before saving and returns a token", async () => {
  const result = await authService.register({
    name: user.name,
    email: user.email,
    phone: user.phone,
    password: "password-123",
    role: user.role,
  });

  assert.deepEqual(savedRegistration, {
    name: user.name,
    email: user.email,
    phone: user.phone,
    passwordHash: "hashed-password",
    role: user.role,
    businessName: undefined,
    category: undefined,
  });
  assert.deepEqual(result, { token: "token-21", user });
});

test("login returns a token for valid credentials", async () => {
  const result = await authService.login({
    email: user.email,
    password: "password-123",
  });

  assert.deepEqual(result, { token: "token-21", user: storedUser });
});

test("login rejects unknown users and incorrect passwords identically", async () => {
  await assert.rejects(
    authService.login({ email: "missing@example.com", password: "bad" }),
    { status: 401, message: "Invalid email or password" },
  );
  await assert.rejects(
    authService.login({ email: user.email, password: "bad" }),
    { status: 401, message: "Invalid email or password" },
  );
});

test("login rejects passwords over bcrypt's byte limit without comparing", async () => {
  const callsBefore = compareCalls;

  await assert.rejects(
    authService.login({
      email: user.email,
      password: "é".repeat(37),
    }),
    { status: 401, message: "Invalid email or password" },
  );
  assert.equal(compareCalls, callsBefore);
});
