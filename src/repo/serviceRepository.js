const { query } = require("../db/pool");

const createServices = async ({
  providerId,
  name,
  description,
  duration_minutes,
  price,
  is_active,
}) => {
  return await query(
    `INSERT INTO services (provider_id, name, description, duration_minutes, price, is_active)
          VALUES ($1,$2,$3,$4,$5,$6)
     RETURNING id, name, description, duration_minutes, price, is_active`,
    [providerId, name, description, duration_minutes, price, is_active ?? true],
  );
};

module.exports = { createServices };
