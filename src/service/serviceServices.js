const { createServices } = require("../repo/serviceRepository");

async function servicesCreation(serviceInput) {
  const services = await createServices({
    providerId: serviceInput.providerId,
    name: serviceInput.name,
    description: serviceInput.description,
    duration_minutes: serviceInput.duration_minutes,
    price: serviceInput.price,
    is_active: serviceInput.is_active,
  });

  return services;
}

module.exports = { servicesCreation };
