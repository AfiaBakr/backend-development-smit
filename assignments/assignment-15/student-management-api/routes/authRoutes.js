const express = require("express");
const rateLimit = require("express-rate-limit");
const { register, login } = require("../controllers/authController");
const { uploadProfileImage } = require("../middleware/uploadMiddleware");
const { registerRules, loginRules } = require("../middleware/validationMiddleware");

const router = express.Router();

// Max 5 login requests per 15 minutes (6th request -> 429)
const loginLimiter = rateLimit({
  windowMs: 15 * 60 * 1000,
  max: 5,
  standardHeaders: true,
  legacyHeaders: false,
  message: { message: "Too many login attempts. Please try again after 15 minutes" },
});

// Multer runs first so multipart/form-data fields are parsed before validation
router.post("/register", uploadProfileImage, registerRules, register);
router.post("/login", loginLimiter, loginRules, login);

module.exports = router;
