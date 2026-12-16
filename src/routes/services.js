const express = require("express");
const { servicesController } = require("../controller/servicesController");
const validate = require("../middleware/validate");
const schemas = require("../schemas");

const router = express.Router();

router.post("/", validate(schemas.services), servicesController.createService);
router.get("/", servicesController.getAllServices);
router.get("/:id", servicesController.getServiceById);
router.put(
  "/:id",
  validate(schemas.services),
  servicesController.updateService,
);
router.delete("/:id", servicesController.deleteService);

module.exports = router;
