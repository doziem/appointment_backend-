const express = require("express");
const {
  availabilityController,
} = require("../controller/availabilityController");
const validate = require("../middleware/validate");
const schemas = require("../schemas");

const router = express.Router();

router.post(
  "/",
  validate(schemas.availability),
  availabilityController.createAvailability,
);
router.put(
  "/:id",
  validate(schemas.availability),
  availabilityController.updateAvailability,
);
router.get("/:id", availabilityController.getById);
router.get("/", availabilityController.getAll);
router.delete("/:id", availabilityController.deleteAvailability);

module.exports = router;
