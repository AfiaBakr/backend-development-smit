const express = require("express");
const { rateLimit } = require("express-rate-limit");

const {
    registerUser,
    verifyEmail,
    resendVerification,
    loginUser,
    forgotPassword,
    resetPassword
} = require("../controllers/authController");

const uploadProfileImage = require("../middleware/uploadMiddleware");

const {
    registerValidation,
    loginValidation,
    handleValidation
} = require("../middleware/validation");

const router = express.Router();

// Limit repeated requests (100 in 15 minutes is enough for testing)
router.use(rateLimit({
    windowMs: 15 * 60 * 1000,
    limit: 100,
    message: { message: "Too many requests. Try again later." }
}));

// Multer runs first so that req.body is filled before validation
router.post("/register", uploadProfileImage, registerValidation, handleValidation, registerUser);

router.get("/verify/:token", verifyEmail);

router.post("/resend-verification", resendVerification);

router.post("/login", loginValidation, handleValidation, loginUser);

router.post("/forgot-password", forgotPassword);

router.post("/reset-password/:token", resetPassword);

module.exports = router;
