const express = require("express");
const rateLimit = require("express-rate-limit");

const app = express();

app.use(express.json());

// Rate Limiter
const loginLimiter = rateLimit({
    windowMs: 15 * 60 * 1000, // 15 minutes
    limit: 5,                 // Maximum 5 requests

    message: {
        message: "Too many login attempts. Try again later."
    }
});

// Login API
app.post("/api/login", loginLimiter, (req, res) => {

    res.json({
        message: "Login API called successfully"
    });

});

app.listen(5000, () => {
    console.log("Server running on port 5000");
});
