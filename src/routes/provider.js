const express = require("express");
const providerController = require("../controller/providerController");
const { authenticate, requireRole, loadProvider } = require("../middleware/auth");
const validate = require("../middleware/validate");
const schemas = require("../schemas");

const router = express.Router();
const requireProvider = [authenticate, requireRole("provider"), loadProvider];

router.get(
  "/",
  validate(schemas.listProviders, "query"),
  providerController.searchProviders,
);
router.get(
  "/:id/slots",
  validate(schemas.idParam, "params"),
  validate(schemas.slotsQuery, "query"),
  providerController.getAvailableSlots,
);
router.get(
  "/me",
  ...requireProvider,
  providerController.getProfile,
);
router.put(
  "/me",
  ...requireProvider,
  validate(schemas.profile),
  providerController.updateProfile,
);
router.get(
  "/:id",
  validate(schemas.idParam, "params"),
  providerController.getProviderDetails,
);

module.exports = router;
