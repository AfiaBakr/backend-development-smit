// Step 8: Create routes/authRoutes.js
// Yahan API endpoints define karenge.
const express = require("express");

const {
    registerUser,
    verifyEmail
} = require("../controllers/authController");

const router = express.Router();

// Registration API
router.post("/register", registerUser);

// Email Verification API
router.get("/verify/:token", verifyEmail);

module.exports = router;
