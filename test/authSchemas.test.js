const assert = require("node:assert/strict");
const { test } = require("node:test");
const schemas = require("../src/schemas");

test("registration normalizes customer email and optional phone", () => {
  const result = schemas.register.safeParse({
    name: "Customer",
    email: "  CUSTOMER@example.com ",
    phone: "   ",
    password: "password-123",
    role: "customer",
  });

  assert.equal(result.success, true);
  assert.equal(result.data.email, "customer@example.com");
  assert.equal(result.data.phone, null);
});

test("provider registration requires a business name and category", () => {
  const result = schemas.register.safeParse({
    name: "Provider",
    email: "provider@example.com",
    password: "password-123",
    role: "provider",
  });

  assert.equal(result.success, false);
});

test("registration rejects passwords exceeding bcrypt's byte limit", () => {
  const result = schemas.register.safeParse({
    name: "Customer",
    email: "customer@example.com",
    password: "é".repeat(37),
    role: "customer",
  });

  assert.equal(result.success, false);
});

test("login rejects passwords exceeding bcrypt's byte limit", () => {
  const result = schemas.login.safeParse({
    email: "customer@example.com",
    password: "é".repeat(37),
  });

  assert.equal(result.success, false);
});
