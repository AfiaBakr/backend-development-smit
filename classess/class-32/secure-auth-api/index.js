const express = require("express");
const helmet = require("helmet");

const app = express();

// Enable Helmet security headers
app.use(helmet());

// Home API
app.get("/", (req, res) => {
    res.json({
        message: "Welcome to My API",
        security: "Helmet is enabled"
    });
});

// Start server
app.listen(3000, () => {
    console.log("Server running on port 3000");
});
