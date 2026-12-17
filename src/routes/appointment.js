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

module.exports = router;
