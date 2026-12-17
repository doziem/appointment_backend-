const {
  deleteAvailability,
  getAllAvailability,
  getAvailabilityById,
  updateAvailability,
  availabilityService,
} = require("../service/availabilityService");

const availabilityController = {
  createAvailability: async (req, res) => {
    try {
      const availability = await availabilityService({
        providerId: req.providerId,
        day_of_week: req.valid.body.day_of_week,
        start_time: req.valid.body.start_time,
        end_time: req.valid.body.end_time,
      });
      res.status(201).json(availability);
    } catch (error) {
      res.status(500).json({ error: error.message });
    }
  },

  updateAvailability: async (req, res) => {
    try {
      const updatedAvailability = await updateAvailability(
        req.valid.params.id,
        req.providerId,
        req.valid.body,
      );
      res.status(200).json(updatedAvailability);
    } catch (error) {
      res.status(500).json({ error: error.message });
    }
  },

  getById: async (req, res) => {
    try {
      const availability = await getAvailabilityById(req.params.id);
      res.status(200).json(availability);
    } catch (error) {
      res.status(500).json({ error: error.message });
    }
  },

  getAll: async (_req, res) => {
    try {
      const availability = await getAllAvailability();
      res.status(200).json(availability);
    } catch (error) {
      res.status(500).json({ error: error.message });
    }
  },
  deleteAvailability: async (req, res) => {
    try {
      const deletedAvailability = await deleteAvailability(
        req.valid.params.id,
        req.providerId,
      );
      res.status(200).json(deletedAvailability);
    } catch (error) {
      res.status(500).json({ error: error.message });
    }
  },
};

module.exports = availabilityController;
