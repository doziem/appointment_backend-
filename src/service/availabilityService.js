const availabilityRepository = require("../repo/availabilityRepository");

async function availabilityService(params) {
  const { providerId, day_of_week, start_time, end_time } = params;

  const availability = await availabilityRepository.createAvailability({
    provider_id: providerId,
    day_of_week,
    start_time,
    end_time,
  });

  return availability;
}

async function updateAvailability(id, providerId, availabilityData) {
  const updatedAvailability = await availabilityRepository.updateAvailability(
    id,
    providerId,
    availabilityData,
  );
  return updatedAvailability;
}

async function getAvailabilityById(id) {
  const availability = await availabilityRepository.getAvailabilityById(id);
  return availability;
}

async function getAllAvailability() {
  const availability = await availabilityRepository.getAllAvailability();
  return availability;
}

async function deleteAvailability(id, providerId) {
  const deletedAvailability = await availabilityRepository.deleteAvailability(
    id,
    providerId,
  );
  return deletedAvailability;
}

module.exports = {
  availabilityService,
  updateAvailability,
  getAvailabilityById,
  getAllAvailability,
  deleteAvailability,
};
