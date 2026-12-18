const { query } = require("../db/pool");

const createServicesQuery = async ({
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

const getAllServicesQuery = async () => {
  const { rows } = await query(
    `SELECT id, provider_id, name, description, duration_minutes, price, is_active
     FROM services`,
  );
  return rows;
};

const getServiceByIdQuery = async (id) => {
  const { rows } = await query(
    `SELECT id, provider_id, name, description, duration_minutes, price, is_active  
      FROM services
      WHERE id = $1`,
    [id],
  );
  return rows[0];
};

const updateServiceQuery = async (id, providerId, serviceData) => {
  const { rows } = await query(
    `UPDATE services SET name = $1, description = $2, duration_minutes = $3, price = $4, is_active = $5
      WHERE id = $6 AND provider_id = $7
      RETURNING id, provider_id, name, description, duration_minutes, price, is_active`,
    [
      serviceData.name,
      serviceData.description,
      serviceData.duration_minutes,
      serviceData.price,
      serviceData.is_active,
      id,
      providerId,
    ],
  );
  return rows[0];
};

const deleteServiceQuery = async (id, providerId) => {
 const { rows } = await query('DELETE FROM services WHERE id = $1', [id])
  return rows[0];
};

const getServicesByIdAndIsActiveQuery = async (id, is_active) => {
  const { rows } = await query(
    `SELECT id, provider_id, name, description, duration_minutes, price, is_active
      FROM services
      WHERE provider_id = $1 AND is_active = $2`,
    [id, is_active],
  );
  return rows;
};

const getActiveServiceQuery = async (providerId, serviceId) => {
  const { rows } = await query(
    `SELECT id, provider_id, name, duration_minutes, price
       FROM services WHERE id = $1 AND provider_id = $2 AND is_active`,
    [serviceId, providerId],
  );

  return rows[0];
};

const updateServiceIsActiveQuery = async (id) => {
  const { rows } = await query(
      'UPDATE services SET is_active = FALSE, updated_at = now() WHERE id = $1', [id])
  return rows[0];
};

module.exports = {
  createServicesQuery,
  getAllServicesQuery,
  getServiceByIdQuery,
  updateServiceQuery,
  deleteServiceQuery,
  getServicesByIdAndIsActiveQuery,
  getActiveServiceQuery,
  updateServiceIsActiveQuery
};
