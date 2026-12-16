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

async function getAllServices() {
  const services = await getAllServices();
  return services;
}

async function getServiceById(id) {
  const service = await getServiceById(id);
  return service;
}

async function updateService(id, serviceData) {
  const updatedService = await updateService(id, serviceData);
  return updatedService;
}

async function deleteService(id, providerId) {
  const deletedService = await deleteService(id, providerId);
  return deletedService;
}

module.exports = {
  servicesCreation,
  getAllServices,
  getServiceById,
  updateService,
  deleteService,
};
