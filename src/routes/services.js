const express = require("express");
const { servicesController } = require("../controller/servicesController");
const validate = require("../middleware/validate");
const schemas = require("../schemas");

const router = express.Router();

router.post("/", validate(schemas.services), servicesController);

module.exports = router;
