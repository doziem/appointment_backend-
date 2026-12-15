const db = require("../db/pool");

const registerUser = async ({
  name,
  email,
  phone,
  passwordHash,
  role,
  businessName,
  category,
}) => {
  return db.withTransaction(async (client) => {
    const { rows } = await client.query(
      `INSERT INTO users (name, email, phone, password_hash, role) VALUES ($1,$2,$3,$4,$5)
       RETURNING id, name, email, phone, role`,
      [name, email, phone, passwordHash, role],
    );
    const user = rows[0];

    if (role === "provider") {
      await client.query(
        "INSERT INTO provider_profiles (user_id, business_name, category) VALUES ($1,$2,$3)",
        [user.id, businessName, category],
      );
    }

    return user;
  });
};

const getUserByEmail = async (email) => {
  return db.query(
    `SELECT id, name, email, phone, role, password_hash
     FROM users
     WHERE lower(email) = $1`,
    [email],
  );
};

module.exports = { registerUser, getUserByEmail };
