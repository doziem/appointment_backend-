const express = require("express");
const { servicesController } = require("../controller/servicesController");
const validate = require("../middleware/validate");
const schemas = require("../schemas");
const { authenticate, requireRole, loadProvider } = require("../middleware/auth");

const router = express.Router();

router.post(
  "/",
  authenticate,
  requireRole("provider"),
  loadProvider,
  validate(schemas.services),
  servicesController.createService,
);
router.get("/", servicesController.getAllServices);
router.get("/:id", servicesController.getServiceById);
router.put(
  "/:id",
  authenticate,
  requireRole("provider"),
  loadProvider,
  validate(schemas.idParam, "params"),
  validate(schemas.services),
  servicesController.updateService,
);
router.delete(
  "/:id",
  authenticate,
  requireRole("provider"),
  loadProvider,
  servicesController.deleteService,
);

module.exports = router;
