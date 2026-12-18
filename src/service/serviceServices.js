const {
  createServicesQuery,
  getServiceByIdQuery,
  updateServiceQuery,
  deleteServiceQuery,
  getAllServicesQuery, updateServiceIsActiveQuery, getActiveServiceQuery,
} = require("../repo/serviceRepository");
const {checkAppointmentUsageQuery} = require("../repo/appointmentRepository");
const { getAvailableSlots } = require("./appointmentService");
const AppError = require("../util/AppError");

async function servicesCreation(serviceInput, providerId) {
  return await createServicesQuery({
    providerId,
    name: serviceInput.name,
    description: serviceInput.description,
    duration_minutes: serviceInput.duration_minutes,
    price: serviceInput.price,
    is_active: serviceInput.is_active,
  });
}

async function getAllServices() {
  return await getAllServicesQuery();
}

async function getServiceById(id) {
  return await getServiceByIdQuery(id);
}

async function updateService(id, providerId, serviceData) {
  return await updateServiceQuery(id, providerId, serviceData);
}

async function deleteService(id, providerId) {
  const service = await getServiceByIdQuery(id);
  if (!service) {
    throw new Error("Service not found");
  }
  if (service.provider_id !== providerId) {
    throw new Error("Unauthorized to delete this service");
  }
  const used = await checkAppointmentUsageQuery(id);
  if(used.rowCount) {
  await updateServiceIsActiveQuery(id);

  }
  return await deleteServiceQuery(id, providerId);
}

async function getAvailableServiceSlots(params, query) {
  const {id} = params;
  const {service_id, date} = query;
  const service = await getActiveServiceQuery(id, service_id);
  if (!service) throw new AppError(404, "Service not found");
  const slots = await getAvailableSlots(id, service, date);

  return { date, service: { id: service.id, name: service.name, duration_minutes: service.duration_minutes }, slots }
}
module.exports = {
  servicesCreation,
  getAllServices,
  getServiceById,
  updateService,
  deleteService,
  getAvailableServiceSlots
};
