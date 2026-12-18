const {
  servicesCreation,
  getAllServices,
  getServiceById,
  updateService,
  deleteService,
} = require("../service/serviceServices");

const servicesController = {
  createService: async (req, res) => {
    try {
      const { rows } = await servicesCreation(req.valid.body, req.providerId);
      res.status(201).json(rows[0]);
    } catch (error) {
      res.status(500).json({ error: error.message });
    }
  },

  getAllServices: async (_req, res) => {
    try {
      const services = await getAllServices();
      res.status(200).json(services);
    } catch (error) {
      res.status(500).json({ error: error.message });
    }
  },

  getServiceById: async (req, res) => {
    try {
      const service = await getServiceById(req.params.id);
      res.status(200).json(service);
    } catch (error) {
      res.status(500).json({ error: error.message });
    }
  },

  updateService: async (req, res) => {
    try {
      const updatedService = await updateService(
        req.valid.params.id,
        req.providerId,
        req.valid.body,
      );
      if (!updatedService) {
        return res.status(404).json({ error: "Service not found" });
      }
      res.status(200).json(updatedService);
    } catch (error) {
      res.status(500).json({ error: error.message });
    }
  },

  deleteService: async (req, res) => {
    try {
       await deleteService(req.params.id, req.providerId);
      return res.json({ deleted: false, deactivated: true, message: 'Service has bookings, so it was deactivated instead of deleted.' });

    } catch (error) {
      res.status(500).json({ error: error.message });
    }
  },
};

module.exports = { servicesController };
