const express = require("express");
const { rateLimit } = require("express-rate-limit");
const { config } = require("../config");
const validate = require("../middleware/validate");
const schemas = require("../schemas");
const { registerUser, loginUser } = require("../controller/authController");

const router = express.Router();
const limiter = rateLimit({
  windowMs: 15 * 60 * 1000,
  limit: config.authRateLimit,
  standardHeaders: true,
  legacyHeaders: false,
  message: { error: "Too many attempts. Try again later." },
});

router.use(limiter);

router.post("/register", validate(schemas.register), registerUser);
router.post("/login", validate(schemas.login), loginUser);

module.exports = router;
