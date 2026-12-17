const { query } = require("../db/pool");

const availabilityRepository = {
  createAvailability: async (data) => {
    const { rows } = await query(
      `INSERT INTO availability (provider_id, day_of_week, start_time, end_time)  VALUES ($1,$2,$3,$4)
       RETURNING id, day_of_week, to_char(start_time,'HH24:MI') AS start_time, to_char(end_time,'HH24:MI') AS end_time`,
      [data.provider_id, data.day_of_week, data.start_time, data.end_time],
    );
    return rows[0];
  },
  updateAvailability: async (id, providerId, availabilityData) => {
    const { rows } = await query(
      `UPDATE availability
       SET day_of_week = $1, start_time = $2, end_time = $3
       WHERE id = $4 AND provider_id = $5
       RETURNING id, day_of_week,
                 to_char(start_time, 'HH24:MI') AS start_time,
                 to_char(end_time, 'HH24:MI') AS end_time`,
      [
        availabilityData.day_of_week,
        availabilityData.start_time,
        availabilityData.end_time,
        id,
        providerId,
      ],
    );
    return rows[0];
  },
  deleteAvailability: async (id, providerId) => {
    const { rows } = await query(
      "DELETE FROM availability WHERE id = $1 AND provider_id = $2 RETURNING id",
      [id, providerId],
    );
    return rows[0];
  },
  getAvailabilityById: async (id) => {
    const { rows } = await query(
      `SELECT id, day_of_week, to_char(start_time,'HH24:MI') AS start_time, to_char(end_time,'HH24:MI') AS end_time
       FROM availability 
       WHERE provider_id = $1 
       ORDER BY day_of_week, start_time`,
      [id],
    );
    return rows[0];
  },
  getAllAvailability: async () => {
    const { rows } = await query(`
        SELECT id, day_of_week, to_char(start_time,'HH24:MI') AS start_time, to_char(end_time,'HH24:MI') AS end_time
       FROM availability 
       ORDER BY day_of_week, start_time`);
    return rows;
  },
  getAvailabilityByProviderIdAndDayOfWeek: async (providerId, date) => {
    const { rows } = await query(
      `SELECT to_char(start_time, 'HH24:MI') AS s, to_char(end_time, 'HH24:MI') AS e
       FROM availability 
       WHERE provider_id = $1 AND day_of_week = $2 
       ORDER BY start_time`,
      [providerId, date],
    );

    return rows;
  },
};

module.exports = availabilityRepository;
