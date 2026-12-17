const express = require("express");
const availabilityController = require("../controller/availabilityController");
const validate = require("../middleware/validate");
const schemas = require("../schemas");
const { authenticate, requireRole, loadProvider } = require("../middleware/auth");

const router = express.Router();

router.post(
  "/",
  authenticate,
  requireRole("provider"),
  loadProvider,
  validate(schemas.availability),
  availabilityController.createAvailability,
);
router.put(
  "/:id",
  authenticate,
  requireRole("provider"),
  loadProvider,
  validate(schemas.idParam, "params"),
  validate(schemas.availability),
  availabilityController.updateAvailability,
);
router.get("/:id", availabilityController.getById);
router.get("/", availabilityController.getAll);
router.delete(
  "/:id",
  authenticate,
  requireRole("provider"),
  loadProvider,
  validate(schemas.idParam, "params"),
  availabilityController.deleteAvailability,
);

module.exports = router;
