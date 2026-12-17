const {
  createServicesQuery,
  getServiceByIdQuery,
  updateServiceQuery,
  deleteServiceQuery,
  getAllServicesQuery,
} = require("../repo/serviceRepository");

async function servicesCreation(serviceInput) {
  const services = await createServicesQuery({
    providerId: serviceInput.provider_id,
    name: serviceInput.name,
    description: serviceInput.description,
    duration_minutes: serviceInput.duration_minutes,
    price: serviceInput.price,
    is_active: serviceInput.is_active,
  });

  return services;
}

async function getAllServices() {
  const services = await getAllServicesQuery();
  return services;
}

async function getServiceById(id) {
  const service = await getServiceByIdQuery(id);
  return service;
}

async function updateService(id, serviceData) {
  const updatedService = await updateServiceQuery(id, serviceData);
  return updatedService;
}

async function deleteService(id, providerId) {
  const deletedService = await deleteServiceQuery(id, providerId);
  return deletedService;
}

module.exports = {
  servicesCreation,
  getAllServices,
  getServiceById,
  updateService,
  deleteService,
};
