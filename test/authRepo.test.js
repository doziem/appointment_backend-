const assert = require("node:assert/strict");
const { test, mock } = require("node:test");
const pool = require("../src/db/pool");

let client;
let transactionCount = 0;
mock.method(pool, "withTransaction", (callback) => {
  transactionCount += 1;
  return callback(client);
});
const { registerUser } = require("../src/repo/auth");

test("registerUser inserts provider and profile in one transaction", async () => {
  const queries = [];
  const user = {
    id: 12,
    name: "Provider",
    email: "provider@example.com",
    phone: "123",
    role: "provider",
  };
  client = {
    query: async (sql, params) => {
      queries.push({ sql, params });
      if (sql.startsWith("INSERT INTO users")) return { rows: [user] };
      return { rows: [] };
    },
  };

  const result = await registerUser({
    name: user.name,
    email: user.email,
    phone: user.phone,
    passwordHash: "hashed-password",
    role: user.role,
    businessName: "Provider Business",
    category: "wellness",
  });

  assert.equal(result, user);
  assert.deepEqual(
    queries.map(({ sql }) => sql),
    [
      `INSERT INTO users (name, email, phone, password_hash, role) VALUES ($1,$2,$3,$4,$5)
       RETURNING id, name, email, phone, role`,
      "INSERT INTO provider_profiles (user_id, business_name, category) VALUES ($1,$2,$3)",
    ],
  );
  assert.deepEqual(queries[0].params, [
    user.name,
    user.email,
    user.phone,
    "hashed-password",
    user.role,
  ]);
  assert.deepEqual(queries[1].params, [user.id, "Provider Business", "wellness"]);
  assert.equal(transactionCount, 1);
});
