async function availabilityService(params) {
  const { providerId, day_of_week, start_time, end_time } = params;

  const availability = await availabilityRepository.create({
    provider_id: providerId,
    day_of_week,
    start_time,
    end_time,
  });

  return availability;
}

async function updateAvailability(id, availabilityData) {
  const updatedAvailability = await availabilityRepository.update(
    id,
    availabilityData,
  );
  return updatedAvailability;
}

async function getAvailabilityById(id) {
  const availability = await availabilityRepository.getById(id);
  return availability;
}

async function getAllAvailability() {
  const availability = await availabilityRepository.getAll();
  return availability;
}

async function deleteAvailability(id, providerId) {
  const deletedAvailability = await availabilityRepository.delete(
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
