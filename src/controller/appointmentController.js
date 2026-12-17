const appointmentService = require("../service/appointmentService");

const appointmentController = {
  appointmentCreation: async (req, res) => {
    try {
      const result = appointmentService.createAppointment(req.valid.body);

      res.status(201).json(result);
    } catch (error) {
      res.status(500).json({ error: error.message });
    }
  },
};

module.exports = appointmentController;
