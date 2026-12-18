const { config } = require("../config");
const { query } = require("../db/pool");

const TZ = config.timezone;

const SELECT = `
  SELECT a.id, a.status, a.service_id, a.service_name, a.duration_minutes, a.price, a.notes,
         a.cancelled_by, a.status_reason, a.created_at, a.start_at, a.end_at,
         to_char(a.start_at AT TIME ZONE '${TZ}', 'YYYY-MM-DD"T"HH24:MI') AS start_local,
         to_char(a.end_at   AT TIME ZONE '${TZ}', 'YYYY-MM-DD"T"HH24:MI') AS end_local,
         (a.start_at <= now()) AS started,
         p.id AS provider_id, p.business_name, p.category, p.location, pu.phone AS provider_phone,
         cu.id AS customer_id, cu.name AS customer_name, cu.email AS customer_email, cu.phone AS customer_phone
    FROM appointments a
    JOIN provider_profiles p ON p.id = a.provider_id
    JOIN users pu ON pu.id = p.user_id
    JOIN users cu ON cu.id = a.customer_id`;

const appointmentRepository = {
  createAppointmentQuery: async (data) => {
    const { rows } = await query(
      `INSERT INTO appointments
       (customer_id, provider_id, service_id, service_name, duration_minutes, price, start_at, end_at, notes)
     VALUES ($1, $2, $3, $4, $5::int, $6,
             ($7::date + $8::time) AT TIME ZONE $9::text,
             (($7::date + $8::time) + make_interval(mins => $5::int)) AT TIME ZONE $9::text,
             $10)
     RETURNING id`,
      [
        data.customerId,
        data.providerId,
        data.serviceId,
        data.serviceName,
        data.serviceDurationMinutes,
        data.servicePrice,
        data.date,
        data.time,
        data.timeZone,
        data.notes,
      ],
    );
    return rows[0];
  },

  getAppointmentByIdQuery: async (id) => {
    const { rows } = await query(`${SELECT} WHERE a.id = $1`, [id]);
    return rows[0];
  },

  getAppointmentForProviderOrCustomerQuery: async (providerId) => {
    const { rows } = await query(
      "SELECT user_id FROM provider_profiles WHERE id = $1",
      [providerId],
    );
    return rows[0];
  },

  getAccessibleAppointmentQuery: async (user, id) => {
    const { rows } = await query(
      `${SELECT}
       WHERE a.id = $1
         AND (a.customer_id = $2 OR p.user_id = $2)`,
      [id, user.id],
    );
    return rows[0];
  },

  listAppointmentsQuery: async (where, order, params) => {
    const { rows } = await query(
      `${SELECT} WHERE ${where.join(" AND ")} ORDER BY a.start_at ${order}`,
      params,
    );
    return rows;
  },

  getBusyTimeQuery: async (providerId, date, timeZone) => {
    const { rows } = await query(
      `SELECT EXTRACT(EPOCH FROM ((start_at AT TIME ZONE $3::text) - $2::timestamp)) / 60 AS s,
       EXTRACT(EPOCH FROM ((end_at   AT TIME ZONE $3::text) - $2::timestamp)) / 60 AS e
       FROM appointments
       WHERE provider_id = $1 AND status IN ('pending','confirmed')
       AND start_at < (($2::timestamp + interval '1 day') AT TIME ZONE $3::text)
       AND end_at   > ($2::timestamp AT TIME ZONE $3::text)`,
      [providerId, date, timeZone],
    );

    return rows;
  },
  getAvailabilityByDateAndTimeQuery: async (date, timeZone) => {
    const { rows } = await query(
      `SELECT EXTRACT(EPOCH FROM ((now() AT TIME ZONE $2::text) - $1::timestamp)) / 60 AS m`,
      [date, timeZone],
    );

    return rows;
  },

  updateAppointmentStatusQuery: async (
    next,
    cancelledBy,
    reason,
    id,
    status,
  ) => {
    const result = await query(
      `UPDATE appointments SET status = $1, cancelled_by = $2, status_reason = $3, updated_at = now()
      WHERE id = $4 AND status = $5`,
      [next, cancelledBy, reason, id, status],
    );

    return result;
  },
    checkAppointmentUsageQuery: async (serviceId) => {
      return await query(
          'SELECT 1 FROM appointments WHERE service_id = $1 LIMIT 1', [serviceId]);
    }
}

module.exports = appointmentRepository;
