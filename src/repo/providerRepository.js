const { query, withTransaction } = require("../db/pool");

const PROFILE_SQL = `
  SELECT p.id, p.business_name, p.category, p.bio, p.location,
         u.name, u.email, u.phone
  FROM provider_profiles p
  JOIN users u ON u.id = p.user_id
  WHERE p.id = $1`;

const providerRepository = {
  async getProviderProfile(providerId) {
    const { rows } = await query(PROFILE_SQL, [providerId]);
    return rows[0];
  },

  async updateProviderProfile(providerId, updateData) {
    return withTransaction(async (client) => {
      const { business_name, category, bio, location, phone } = updateData;

      await client.query(
        `UPDATE provider_profiles
         SET business_name = $1, category = $2, bio = $3, location = $4,
             updated_at = now()
         WHERE id = $5`,
        [business_name, category, bio, location, providerId],
      );
      await client.query(
        `UPDATE users
         SET phone = $1, updated_at = now()
         WHERE id = (SELECT user_id FROM provider_profiles WHERE id = $2)`,
        [phone, providerId],
      );

      const { rows } = await client.query(PROFILE_SQL, [providerId]);
      return rows[0];
    });
  },

  async getProviderServices(providerId) {
    const { rows } = await query(
      `SELECT id, name, description, duration_minutes, price, is_active
       FROM services
       WHERE provider_id = $1
       ORDER BY is_active DESC, name`,
      [providerId],
    );
    return rows;
  },

  async searchProviders(searchParams) {
    const { q, category, page, limit } = searchParams;
    const like = (value) => `%${value.replace(/[\\%_]/g, "\\$&")}%`;

    const { rows } = await query(
      `SELECT p.id, p.business_name, p.category, p.bio, p.location,
              (SELECT MIN(price) FROM services s
               WHERE s.provider_id = p.id AND s.is_active) AS min_price,
              (SELECT COUNT(*) FROM services s
               WHERE s.provider_id = p.id AND s.is_active)::int AS service_count,
              COUNT(*) OVER()::int AS total
       FROM provider_profiles p
       WHERE EXISTS (
               SELECT 1 FROM services s
               WHERE s.provider_id = p.id AND s.is_active
             )
         AND ($1::text IS NULL OR lower(p.category) = lower($1))
         AND ($2::text IS NULL OR p.business_name ILIKE $2 OR p.bio ILIKE $2
              OR p.location ILIKE $2 OR p.category ILIKE $2)
       ORDER BY p.business_name
       LIMIT $3 OFFSET $4`,
      [category || null, q ? like(q) : null, limit, (page - 1) * limit],
    );
    return rows;
  },

  async getProviderDetails(providerId) {
    const { rows } = await query(
      `SELECT p.id, p.business_name, p.category, p.bio, p.location,
              u.name AS owner_name
       FROM provider_profiles p
       JOIN users u ON u.id = p.user_id
       WHERE p.id = $1`,
      [providerId],
    );
    if (!rows[0]) return null;

    const [servicesResult, hoursResult] = await Promise.all([
      query(
        `SELECT id, name, description, duration_minutes, price
         FROM services
         WHERE provider_id = $1 AND is_active
         ORDER BY price, name`,
        [providerId],
      ),
      query(
        `SELECT day_of_week,
                to_char(start_time, 'HH24:MI') AS start_time,
                to_char(end_time, 'HH24:MI') AS end_time
         FROM availability
         WHERE provider_id = $1
         ORDER BY day_of_week, start_time`,
        [providerId],
      ),
    ]);

    return {
      ...rows[0],
      services: servicesResult.rows,
      hours: hoursResult.rows,
    };
  },
};

module.exports = providerRepository;
