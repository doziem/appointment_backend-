const express = require("express");
const appointmentController = require("../controller/appointmentController");
const validate = require("../middleware/validate");
const schemas = require("../schemas");
const { requireRole, authenticate } = require("../middleware/auth");

const router = express.Router();

router.use(authenticate);

router.post(
  "/",
  requireRole("customer"),
  validate(schemas.appointment),
  appointmentController.appointmentCreation,
);

router.get(
  "/:id",
  validate(schemas.idParam),
  appointmentController.getAppointmentById,
);

router.get(
  "/",
  validate(schemas.listAppointments, 'query'),
  appointmentController.getAppointmentList,
);

router.patch(
  "/:id/status",
  validate(schemas.idParam, "params"),
  validate(schemas.statusChange),
  appointmentController.changeAppointmentStatus,
);
module.exports = router;
