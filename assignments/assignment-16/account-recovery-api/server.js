require("dotenv").config();

const express = require("express");
const helmet = require("helmet");

const connectDB = require("./config/db");
const authRoutes = require("./routes/authRoutes");

const app = express();

// Middleware
app.use(helmet());
app.use(express.json());

// Routes
app.use("/api/auth", authRoutes);

// Home route
app.get("/", (req, res) => {
    res.send("Account Recovery API Running!");
});

// Error handler (for example, badly written JSON)
app.use((error, req, res, next) => {
    const status = error.status || 500;

    res.status(status).json({
        message: status === 500 ? "Something went wrong" : "Invalid request"
    });
});

// Start server
const startServer = async () => {
    await connectDB();

    const PORT = process.env.PORT || 5000;

    // 127.0.0.1 keeps the server local, as the assignment asks
    app.listen(PORT, "127.0.0.1", () => {
        console.log(`Server running on port ${PORT}`);
    });
};

startServer();
