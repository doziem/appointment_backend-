const {
  createServicesQuery,
  getServiceByIdQuery,
  updateServiceQuery,
  deleteServiceQuery,
  getAllServicesQuery,
} = require("../repo/serviceRepository");

async function servicesCreation(serviceInput, providerId) {
  const services = await createServicesQuery({
    providerId,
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

async function updateService(id, providerId, serviceData) {
  const updatedService = await updateServiceQuery(id, providerId, serviceData);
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
