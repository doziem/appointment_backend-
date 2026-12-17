const appointmentService = require("../service/appointmentService");

const appointmentController = {
  appointmentCreation: async (req, res) => {
    try {
      const result = await appointmentService.createAppointment({
        ...req.valid.body,
        customer: req.user,
      });

      res.status(201).json(result);
    } catch (error) {
      res.status(500).json({ error: error.message });
    }
  },
  getAppointmentList: async (req, res) => {
    try {
      const result = await appointmentService.listAppointments(
        req.user,
        req.valid.query,
      );

      res.status(200).json(result);
    } catch (error) {
      res.status(500).json({ error: error.message });
    }
  },

  changeAppointmentStatus: async (req, res) => {
    try {
      const { action, reason } = req.valid.body;

      const result = await appointmentService.changeAppointmentStatus(
        req.user,
        req.valid.params.id,
        action,
        reason,
      );

      res.status(200).json(result);
    } catch (error) {
      res.status(500).json({ error: error.message });
    }
  },

  getAppointmentById: async (req, res) => {
    try {
      const result =
        await appointmentService.getAppointmentForProviderOrCustomer(
          req.user,
          req.valid.params.id,
        );
      res.status(200).json(result);
    } catch (error) {
      res.status(500).json({ error: error.message });
    }
  },
};

module.exports = appointmentController;
