import express from "express";
import bookRoutes from "./routes/bookRoutes.js";
import notFound from "./middleware/notFound.js";
import errorHandler from "./middleware/errorHandler.js";

const app = express();

// Parse incoming JSON data
app.use(express.json());

// Welcome route
app.get("/", (req, res) => {
    res.status(200).json({
        success: true,
        message: "Welcome to Library Management API"
    });
});

// Book routes
app.use("/api/books", bookRoutes);

// Unknown route middleware
app.use(notFound);

// Centralized error handler
app.use(errorHandler);

export default app;
